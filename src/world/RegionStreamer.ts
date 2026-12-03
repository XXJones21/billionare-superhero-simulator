import * as THREE from 'three';
import {tuning} from '../config/tuning';
import type { CollisionWorld } from '../physics/CollisionWorld';
import type { WorldBounds, WorldDefinition } from './WorldDefinition';
import type { CityData } from './sfSample';
import { inPolygon } from './geoMath';
import { createTower } from './foundryTower';
import {prepareChunk,restoreChunk,type PreparedChunk} from './chunkGeometry';
import {createEstate} from './hillsideEstate';
import {loadDistant,distantTuning,type DistantRegion} from './DistantRegion';
import {RegionalSky} from '../presentation/RegionalSky';
import type {EnvironmentLights} from '../presentation/DayNightCycle';

export interface ChunkRecord {id:string;file:string;center:[number,number];sha256:string;bytes:number;buildings:number}
export interface RegionalDestination {id:string;name:string;position:[number,number,number]}
export interface RegionalManifest {schemaVersion:number;id:string;chunkMeters:number;bounds:WorldBounds;chunks:ChunkRecord[];destinations:RegionalDestination[];estate?:{center:[number,number,number];size:[number,number]}}
export interface ChunkData extends CityData {center:[number,number]}
export const regionTuning={residentCap:36,prefetchRadius:2000,evictionRadius:2250,safetyMargin:220,rebaseDistance:2000,parallelLoads:2} as const;
/** SF plus the established estate corridor. The East Bay remains in the distant source layer. */
export function playableRegion(manifest:RegionalManifest):RegionalManifest {
 return {...manifest,chunks:manifest.chunks.filter(c=>c.center[1]>=5000||c.center[0]<4000),destinations:manifest.destinations.filter(d=>d.position[2]>=5000||d.position[0]<4000)};
}
export function tileDistance(record:Pick<ChunkRecord,'center'>,position:THREE.Vector3):number {
 return Math.hypot(Math.max(0,Math.abs(record.center[0]-position.x)-500),Math.max(0,Math.abs(record.center[1]-position.z)-500));
}
export function neededChunks(manifest:RegionalManifest,position:THREE.Vector3,radius:number):ChunkRecord[] {
 return manifest.chunks.filter(c=>tileDistance(c,position)<=radius).sort((a,b)=>tileDistance(a,position)-tileDistance(b,position)||a.id.localeCompare(b.id));
}
export function validateRegion(m:RegionalManifest):void {
 if(m.schemaVersion!==2||m.chunkMeters!==1000||!Array.isArray(m.chunks)||m.chunks.length<1||m.chunks.length>1200)throw new Error('Invalid regional manifest');
 if(!m.bounds||!Object.values(m.bounds).every(Number.isFinite)||m.bounds.minX>=m.bounds.maxX||m.bounds.minZ>=m.bounds.maxZ)throw new Error('Invalid regional bounds');
 if(m.estate&&(!Array.isArray(m.estate.center)||m.estate.center.length!==3||!m.estate.center.every(Number.isFinite)))throw new Error('Invalid estate');
 const ids=new Set<string>();
 for(const c of m.chunks){if(!/^-?\d+_-?\d+$/.test(c.id)||c.file!==c.id+'.json'||ids.has(c.id)||!Number.isInteger(c.bytes)||c.bytes<=0||c.bytes>8_000_000||!Array.isArray(c.center)||c.center.length!==2||!c.center.every(Number.isFinite)||c.center[0]!==Number(c.id.split('_')[0])*1000+500||c.center[1]!==Number(c.id.split('_')[1])*1000+500||!/^[a-f0-9]{64}$/.test(c.sha256))throw new Error('Invalid chunk record');ids.add(c.id);}
 if(!m.destinations?.length||!m.destinations.every(d=>d.position.length===3&&d.position.every(Number.isFinite)))throw new Error('Missing regional destinations');
}
export async function fetchChunk(base:string,record:ChunkRecord,signal?:AbortSignal):Promise<ChunkData> {
 const response=await fetch(base+record.file,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});if(!response.ok)throw new Error(`Area ${record.id} could not load (${response.status})`);
 const bytes=await response.arrayBuffer();if(bytes.byteLength!==record.bytes)throw new Error('Area size mismatch: '+record.id);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==record.sha256)throw new Error('Area checksum mismatch: '+record.id);
 const data=JSON.parse(new TextDecoder().decode(bytes)) as ChunkData;
 if(data.schemaVersion!==2||data.id!==record.id||data.extent!==1000||data.terrain?.size!==65||data.terrain.heights.length!==65**2||!data.terrain.heights.every(Number.isFinite)||data.center?.some((v,i)=>v!==record.center[i])||!Array.isArray(data.land)||!Array.isArray(data.roads)||!Array.isArray(data.pads)||data.buildings.length>15000)throw new Error('Invalid area geometry: '+record.id);
 return data;
}

function disposeGroup(group:THREE.Group) {
 const materials=new Set<THREE.Material>();group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});materials.forEach(m=>m.dispose());group.removeFromParent();
}
type Resident={data:Pick<PreparedChunk,'center'|'land'>;group:THREE.Group;handles:number[]};

/** Downloads can finish asynchronously; residency and collision commit together between fixed steps. */
export class RegionStreamer {
 readonly root=new THREE.Group();
 readonly origin=new THREE.Vector3();
 readonly residents=new Map<string,Resident>();
 private decoded=new Map<string,PreparedChunk>();
 private worker?:Worker;
 private jobs=new Map<number,{resolve:(d:PreparedChunk)=>void;reject:(e:Error)=>void}>();
 private sequence=0;
 private pending=new Set<string>();
 private errors=new Map<string,string>();
 private wanted:ChunkRecord[]=[];
 private physics?:CollisionWorld;
 private abort=new AbortController();
 private disposed=false;
  private coverage:Set<string>;
 readonly playable:RegionalManifest;
 private staticHandles:number[]=[];
 private tower=createTower(175.708);
 private estate?:ReturnType<typeof createEstate>;
 loads=0;evictions=0;rebases=0;holdFrames=0;peakResidents=0;maxCommitMs=0;
 holding=false;status='';
 distant?:DistantRegion;
 distantStatus='disabled';
 get farClip(){return this.distant?distantTuning.far:4500;}
 enableDistant(scene:THREE.Scene,manifestHash:string){
  this.distantStatus='loading';
  void loadDistant(this.base,this.manifest,manifestHash,this.abort.signal).then(distant=>{
   if(this.disposed){distant.dispose();return;}
   this.distant=distant;this.root.add(distant.root);distant.update(this.residents);this.distantStatus='ready';
   if(scene.fog instanceof THREE.Fog){scene.fog.near=distantTuning.fogNear;scene.fog.far=distantTuning.fogFar;}
  }).catch(()=>{if(!this.disposed)this.distantStatus='unavailable · nearby scenery retained';});
 }
 constructor(readonly manifest:RegionalManifest,private base:string,initial:ChunkData[]){this.playable=playableRegion(manifest);this.coverage=new Set(this.playable.chunks.map(c=>c.id));initial.forEach(d=>this.decoded.set(d.id,prepareChunk(d)));if(typeof Worker!=='undefined'){this.worker=new Worker(new URL('./chunk.worker.ts',import.meta.url),{type:'module'});this.worker.onmessage=({data})=>{const job=this.jobs.get(data.job);if(!job)return;this.jobs.delete(data.job);if(data.error)job.reject(new Error(data.error));else job.resolve(data.chunk);};this.worker.onerror=()=>{for(const job of this.jobs.values())job.reject(new Error('Area preparation worker failed'));this.jobs.clear();this.worker?.terminate();this.worker=undefined;};}if(manifest.estate)this.estate=createEstate(manifest.estate.center);}
 get facilities(){return this.estate?[this.estate.facility,this.tower.facility]:[this.tower.facility];}
 async prepare(data:ChunkData):Promise<PreparedChunk>{if(!this.worker)return prepareChunk(data);const job=++this.sequence;return new Promise((resolve,reject)=>{this.jobs.set(job,{resolve,reject});this.worker!.postMessage({job,data});});}
 async seed(initial:ChunkData[]):Promise<void> {for(const data of initial)this.decoded.set(data.id,await this.prepare(data));}
 attach(scene:THREE.Scene,physics:CollisionWorld) {
  this.physics=physics;scene.add(this.root);this.root.add(this.tower.group);
  this.staticHandles=physics.addGeometry(this.tower.boxes,this.tower.meshes);
  if(this.estate){this.root.add(this.estate.group);this.staticHandles.push(...physics.addGeometry(this.estate.boxes,this.estate.meshes,this.estate.offset));}
  for(const data of this.decoded.values())this.commit(data);this.decoded.clear();physics.world.step();
  this.rebase(new THREE.Vector3().copy(physics.body.translation()).add(physics.origin));
 }
 private commit(data:PreparedChunk) {
  const start=performance.now(),group=restoreChunk(data);
  const handles=this.physics!.addGeometry(data.boxes,data.meshes,new THREE.Vector3(data.center[0],0,data.center[1]));
  this.root.add(group);this.residents.set(data.id,{data:{land:data.land,center:data.center},group,handles});this.loads++;this.peakResidents=Math.max(this.peakResidents,this.residents.size);this.maxCommitMs=Math.max(this.maxCommitMs,performance.now()-start);
 }
 update(position:THREE.Vector3,velocity:THREE.Vector3):void {
  if(!this.physics||this.disposed)return;
  this.wanted=neededChunks(this.playable,position,regionTuning.prefetchRadius).slice(0,regionTuning.residentCap);
  // Small retention band prevents detail/proxy churn when hovering across a load boundary.
  // Wanted cells have priority; residency still has the same hard cap.
  const retained=this.playable.chunks.filter(c=>this.residents.has(c.id)&&tileDistance(c,position)<=regionTuning.evictionRadius&&!this.wanted.includes(c)).sort((a,b)=>tileDistance(a,position)-tileDistance(b,position));
  const ids=new Set([...this.wanted,...retained].slice(0,regionTuning.residentCap).map(c=>c.id));
  for(const [id,r] of this.residents)if(!ids.has(id)){this.physics.removeGeometry(r.handles);disposeGroup(r.group);this.residents.delete(id);this.evictions++;}
  for(const id of this.decoded.keys())if(!ids.has(id))this.decoded.delete(id);
  // One bounded area per rendered frame; never expose rendering before its collision exists.
  const ready=this.wanted.find(c=>this.decoded.has(c.id));
  if(ready){this.commit(this.decoded.get(ready.id)!);this.decoded.delete(ready.id);this.physics.world.step();}
  for(const c of this.wanted){
   if(this.pending.size>=regionTuning.parallelLoads)break;
   if(this.residents.has(c.id)||this.pending.has(c.id)||this.decoded.has(c.id)||this.errors.has(c.id))continue;
   this.pending.add(c.id);
   void fetchChunk(this.base,c,this.abort.signal).then(d=>this.prepare(d)).then(d=>{if(!this.disposed&&this.wanted.some(c=>c.id===d.id))this.decoded.set(d.id,d);}).catch(e=>{if(!this.disposed)this.errors.set(c.id,String(e));}).finally(()=>this.pending.delete(c.id));
  }
  const needed=neededChunks(this.playable,position,regionTuning.safetyMargin+velocity.lengthSq()/(2*tuning.brake));
  const missing=needed.filter(c=>!this.residents.has(c.id));
  const current=`${Math.floor(position.x/1000)}_${Math.floor(position.z/1000)}`;
  this.holding=missing.length>0||!this.residents.has(current);
  const error=missing.find(c=>this.errors.has(c.id));
  this.status=this.holding?(error?'Area unavailable · T retry / R return home':'Preparing nearby area · movement held safely'):'';
  if(this.holding)this.holdFrames++;
  this.distant?.update(this.residents);
 }
 /** Called before simulation at a fixed-step boundary. All global player/route coordinates remain doubles. */
 rebase(position:THREE.Vector3):boolean {
  if(!this.physics||Math.hypot(position.x-this.origin.x,position.z-this.origin.z)<regionTuning.rebaseDistance)return false;
  this.origin.set(Math.round(position.x/1000)*1000,0,Math.round(position.z/1000)*1000);
  this.physics.rebase(this.origin);this.root.position.copy(this.origin).negate();this.rebases++;return true;
 }
 isWater=(x:number,z:number):boolean=>{const c=this.residents.get(`${Math.floor(x/1000)}_${Math.floor(z/1000)}`)?.data;return c?!c.land.some(r=>inPolygon(x-c.center[0],z-c.center[1],r)):false;};
 hasCoverage=(position:THREE.Vector3):boolean=>position.x>=this.manifest.bounds.minX&&position.x<=this.manifest.bounds.maxX&&position.z>=this.manifest.bounds.minZ&&position.z<=this.manifest.bounds.maxZ&&this.coverage.has(`${Math.floor(position.x/1000)}_${Math.floor(position.z/1000)}`);
 coverageDistance(position:THREE.Vector3):number {let distance=Infinity;const x=Math.floor(position.x/1000),z=Math.floor(position.z/1000);for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)if(!this.coverage.has(`${i}_${j}`))distance=Math.min(distance,tileDistance({center:[i*1000+500,j*1000+500]},position));return distance;}
 retry():void {this.errors.clear();}
 snapshot(){return {resident:this.residents.size,pending:this.pending.size,decoded:this.decoded.size,loads:this.loads,evictions:this.evictions,rebases:this.rebases,origin:this.origin.toArray(),holding:this.holding,status:this.status,errors:[...this.errors.values()],peakResidents:this.peakResidents,maxCommitMs:this.maxCommitMs,holdFrames:this.holdFrames,distantStatus:this.distantStatus,distant:this.distant?.snapshot()};}
 dispose(){this.disposed=true;this.abort.abort();this.distant?.dispose();this.worker?.terminate();for(const job of this.jobs.values())job.reject(new Error('Disposed'));this.jobs.clear();for(const r of this.residents.values()){this.physics?.removeGeometry(r.handles);disposeGroup(r.group);}this.residents.clear();this.decoded.clear();this.physics?.removeGeometry(this.staticHandles);}
}

export async function loadBayWorld(startAtCompany=false):Promise<WorldDefinition> {
 const base=`${import.meta.env.BASE_URL}world/bay-corridor/`,response=await fetch(base+'manifest.json');if(!response.ok)throw new Error('Regional manifest could not load');
 const manifestBytes=await response.arrayBuffer(),manifest=JSON.parse(new TextDecoder().decode(manifestBytes)) as RegionalManifest;validateRegion(manifest);
 const manifestHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',manifestBytes)),b=>b.toString(16).padStart(2,'0')).join('');
 const streaming=new RegionStreamer(manifest,base,[]),facility=streaming.facilities[startAtCompany&&streaming.facilities.length>1?1:0],spawn=facility.office.clone();
 try{const initial=await Promise.all(neededChunks(manifest,spawn,700).map(c=>fetchChunk(base,c)));await streaming.seed(initial);}catch(error){streaming.dispose();throw error;}
 const environment:EnvironmentLights={sky:new THREE.HemisphereLight(0xe3f3ff,0x59634f,2.2),sun:new THREE.DirectionalLight(0xffe1bc,3.4)};
 return {environment,id:'bay',boxes:[],meshes:[],spawn,bounds:manifest.bounds,facility,facilities:streaming.facilities,streaming,renderRoot:streaming.root,destinations:streaming.playable.destinations,
  destination:{name:'FOUNDRY · COMPANY TERRACE',position:new THREE.Vector3(...manifest.destinations[0].position)},yaw:facility.yaw-Math.PI/2,isWater:streaming.isWater,
  build(scene){scene.background=new THREE.Color(0xb2ccd0);scene.fog=new THREE.Fog(0xb2ccd0,1100,3200);environment.sun.position.set(-300,700,400);scene.add(environment.sky,environment.sun,environment.sun.target);environment.backdrop=new RegionalSky(scene);if(new URLSearchParams(location.search).get('distant')!=='0')streaming.enableDistant(scene,manifestHash);}
 };
}
