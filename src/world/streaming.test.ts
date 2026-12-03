import {expect,it,vi} from 'vitest';
import {tuning} from '../config/tuning';
import {Scene,Vector3} from 'three';
import {CollisionWorld} from '../physics/CollisionWorld';
import {PlayerController} from '../player/PlayerController';
import {idleInput} from '../input/InputManager';
import {neededChunks,RegionStreamer,validateRegion,playableRegion,type RegionalManifest,type ChunkData} from './RegionStreamer';
import region from '../../public/world/bay-corridor/manifest.json';

const data=(x:number):ChunkData=>({schemaVersion:2,id:`${x}_0`,extent:1000,center:[x*1000+500,500],terrain:{size:65,heights:Array(65**2).fill(0)},land:[[[[-500,-500],[500,-500],[500,500],[-500,500],[-500,-500]]]],buildings:[],roads:[],pads:[]});
const manifest:RegionalManifest={schemaVersion:2,id:'test',chunkMeters:1000,bounds:{minX:0,maxX:4000,minZ:0,maxZ:1000},chunks:Array.from({length:4},(_,i)=>({id:`${i}_0`,file:`${i}_0.json`,center:[i*1000+500,500],bytes:1,sha256:'0'.repeat(64),buildings:0})),destinations:[{id:'home',name:'Home',position:[500,.93,500]}]};
it('keeps Oakland as source scenery but blocks high-speed departure from the SF slice',async()=>{
 const full=region as unknown as RegionalManifest,active=playableRegion(full),stream=new RegionStreamer(full,'/unused/',[]);
 expect(full.chunks).toHaveLength(484);expect(active.destinations.some(d=>d.id.includes('oakland'))).toBe(false);expect(active.destinations.some(d=>d.id==='north-beach')).toBe(true);expect(active.destinations.some(d=>d.id==='estate')).toBe(true);
 expect(stream.hasCoverage(new Vector3(11554,200,-1458))).toBe(false);expect(neededChunks(active,new Vector3(3999,200,0),2000).every(c=>c.center[0]<4000)).toBe(true);
 const physics=await CollisionWorld.create([],new Vector3(3999.5,200,0)),player=new PlayerController(physics,full.bounds,undefined,stream.hasCoverage);player.mode='AIRBORNE';player.velocity.x=tuning.boostSpeed;
 try{player.step({...idleInput(),forward:1,boost:true},-Math.PI/2,0,1/60);expect(player.position.x).toBeLessThan(4000);expect(player.recoveryCount).toBe(0);for(let i=0;i<60;i++)player.step({...idleInput(),forward:-1},-Math.PI/2,0,1/60);expect(player.position.x).toBeLessThan(3990);}finally{stream.dispose();physics.dispose();}
});
it('prefetches across seams and rejects duplicate/unbounded manifest entries',()=>{
 expect(neededChunks(manifest,new Vector3(980,5,500),400).map(c=>c.id)).toEqual(['0_0','1_0']);
 expect(()=>validateRegion(manifest)).not.toThrow();
 expect(()=>validateRegion({...manifest,chunks:[manifest.chunks[0],manifest.chunks[0]]})).toThrow();
 expect(()=>validateRegion({...manifest,chunks:[{...manifest.chunks[0],bytes:9_000_000}]})).toThrow();
});
it('walks across a chunk seam with actual collision and rebases without moving global state',async()=>{
 const physics=await CollisionWorld.create([],new Vector3(990,.93,500));const stream=new RegionStreamer(manifest,'/unused/',[data(0),data(1),data(2),data(3)]);
 stream.attach(new Scene(),physics);const player=new PlayerController(physics,manifest.bounds);
 try {
  for(let i=0;i<300;i++)player.step({...idleInput(),right:1},0,0,1/60,false);
  expect(player.position.x).toBeGreaterThan(1010);expect(player.mode).toBe('GROUNDED');
  const global=player.position.clone(),previous=player.previous.clone(),velocity=player.velocity.clone();
  physics.rebase(new Vector3(1000,0,0));
  expect(new Vector3().copy(physics.body.translation()).add(physics.origin).distanceTo(global)).toBeLessThan(.001);
  expect(player.previous.equals(previous)).toBe(true);expect(player.velocity.equals(velocity)).toBe(true);expect(physics.surfaceBelow().supporting).toBe(true);
  player.step({...idleInput(),right:1},0,0,1/60,false);expect(player.position.x-global.x).toBeCloseTo(4.5/60,3);
  player.reset();expect(player.position.x).toBe(990);expect(physics.body.translation().x).toBe(-10);expect(physics.surfaceBelow().supporting).toBe(true);
 }finally{stream.dispose();physics.dispose();}
});
it('missing areas hold safely and disposal releases all area collision',async()=>{
 vi.stubGlobal('fetch',()=>new Promise(()=>{}));
 const physics=await CollisionWorld.create([],new Vector3(500,.93,500)),stream=new RegionStreamer(manifest,'/unused/',[data(0)]);
 try {
  stream.attach(new Scene(),physics);const resident=physics.world.colliders.len();
  // At full boost, an unavailable tile 500 m ahead must already trigger a hold.
  stream.update(new Vector3(500,1,500),new Vector3(tuning.boostSpeed,0,0));expect(stream.holding).toBe(true);expect(stream.snapshot().pending).toBeLessThanOrEqual(2);
  expect(physics.world.colliders.len()).toBe(resident);expect(physics.surfaceBelow().supporting).toBe(true);
  stream.dispose();expect(physics.world.colliders.len()).toBe(1);
 }finally{physics.dispose();vi.unstubAllGlobals();}
});
