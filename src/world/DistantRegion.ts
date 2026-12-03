import * as THREE from 'three';
import type {RegionalManifest} from './RegionStreamer';

export const distantTuning = {far:28000, fogNear:7000, fogFar:25000, buildingNear:7500, buildingFar:8500, maxBytes:4_000_000} as const;
export interface DistantCell {id:string;center:[number,number];heights:number[];buildings:number[][]}
export interface DistantData {schemaVersion:number;gridSize:number;extent:number;sourceManifestSha256:string;cells:DistantCell[]}
export function validateDistant(data:DistantData, manifest:RegionalManifest) {
  if(data.schemaVersion!==1 || data.gridSize!==17 || data.extent!==1000 || data.cells?.length!==manifest.chunks.length)throw new Error('Invalid distant terrain');
  const records=new Map(manifest.chunks.map(c=>[c.id,c]));
  for(const c of data.cells){
    const record=records.get(c.id);
    if(!record || c.center?.length!==2 || c.center.some((v,i)=>v!==record.center[i]) || c.heights?.length!==289 || !c.heights.every(v=>Number.isFinite(v)&&v>=-100&&v<2000) || !Array.isArray(c.buildings) || c.buildings.length>64)throw new Error('Invalid distant cell');
    for(const b of c.buildings)if(b.length!==6 || !b.every(Number.isFinite) || Math.abs(b[0])>501 || Math.abs(b[2])>501 || b[1]<-100 || b[1]>2000 || b.slice(3).some(v=>v<=0||v>1100))throw new Error('Invalid distant building');
    records.delete(c.id);
  }
}

/** Three fixed draw batches, no colliders or growing cache. Near cells replace proxies atomically. */
export class DistantRegion {
  readonly root=new THREE.Group();
  private mask:THREE.DataTexture;
  private coverage:THREE.DataTexture;
  private indices:Map<string,number>;
  private residentKey='';
  private bytes:Uint8Array;
  private materials:THREE.Material[]=[];
  private geometries:THREE.BufferGeometry[]=[];
  readonly buildings:number;
  constructor(readonly data:DistantData){
    const n=data.cells.length;
    this.indices=new Map(data.cells.map((c,i)=>[c.id,i]));
    this.bytes=new Uint8Array(n);
    this.mask=new THREE.DataTexture(this.bytes,n,1,THREE.RedFormat);
    this.mask.minFilter=this.mask.magFilter=THREE.NearestFilter;this.mask.needsUpdate=true;
    // A padded coverage texture softens the finite dataset boundary into haze, without
    // drawing invented ocean/terrain outside it. Interior cell seams remain unaffected.
    const minX=Math.min(...data.cells.map(c=>c.center[0]))-1500,minZ=Math.min(...data.cells.map(c=>c.center[1]))-1500;
    const width=(Math.max(...data.cells.map(c=>c.center[0]))-minX+1500)/1000,height=(Math.max(...data.cells.map(c=>c.center[1]))-minZ+1500)/1000;
    const coverageBytes=new Uint8Array(width*height);
    data.cells.forEach(c=>{coverageBytes[Math.floor((c.center[1]-minZ)/1000)*width+Math.floor((c.center[0]-minX)/1000)]=255;});
    this.coverage=new THREE.DataTexture(coverageBytes,width,height,THREE.RedFormat);this.coverage.minFilter=this.coverage.magFilter=THREE.LinearFilter;this.coverage.needsUpdate=true;
    const material=(color:number,buildings=false)=>{
      const m=new THREE.MeshStandardMaterial({color,roughness:1});
      m.onBeforeCompile=shader=>{
        shader.uniforms.lodMask={value:this.mask};
        shader.uniforms.lodCoverage={value:this.coverage};
        shader.vertexShader='attribute float lodCell; varying float vLodCell; varying float vLodDistance; varying float vLodHeight; varying vec2 vLodMap;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 lodPoint=vec4(transformed,1.0);
          vLodHeight=100.0;
          #ifdef USE_INSTANCING
            lodPoint=instanceMatrix*lodPoint;
            vLodHeight=instanceMatrix[1][1];
          #endif
          vLodCell=lodCell;
          vLodMap=(lodPoint.xz-vec2(${minX.toFixed(1)},${minZ.toFixed(1)}))/vec2(${(width*1000).toFixed(1)},${(height*1000).toFixed(1)});
          vLodDistance=length((modelMatrix*lodPoint).xz-cameraPosition.xz);
        `);
        shader.fragmentShader='uniform sampler2D lodMask; uniform sampler2D lodCoverage; varying vec2 vLodMap; varying float vLodCell; varying float vLodDistance; varying float vLodHeight;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
          #include <clipping_planes_fragment>
          if(texture2D(lodMask,vec2((vLodCell+0.5)/${n.toFixed(1)},0.5)).r>0.5)discard;
          float boundaryHaze=1.0-smoothstep(0.5,1.0,texture2D(lodCoverage,vLodMap).r);
          float boundaryGrain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
          if(boundaryHaze>boundaryGrain)discard;
          ${buildings?`if(vLodHeight<35.0){
            float fade=smoothstep(${distantTuning.buildingNear.toFixed(1)},${distantTuning.buildingFar.toFixed(1)},vLodDistance);
            float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
            if(fade>grain)discard;
          }`:''}
        `);
      };
      m.customProgramCacheKey=()=>`distant-${n}-${buildings}`;this.materials.push(m);return m;
    };
    const positions:number[]=[],cells:number[]=[],triangles:number[]=[];
    data.cells.forEach((c,index)=>{
      const offset=positions.length/3;
      for(let row=0;row<17;row++)for(let col=0;col<17;col++){
        positions.push(c.center[0]-500+col*62.5,c.heights[row*17+col],c.center[1]-500+row*62.5);cells.push(index);
        if(row<16&&col<16){const a=offset+row*17+col;triangles.push(a,a+17,a+1,a+1,a+17,a+18);}
      }
    });
    const terrain=new THREE.BufferGeometry();terrain.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));terrain.setAttribute('lodCell',new THREE.Float32BufferAttribute(cells,1));terrain.setIndex(triangles);terrain.computeVertexNormals();terrain.computeBoundingSphere();
    this.root.add(new THREE.Mesh(terrain,material(0x969b86)));this.geometries.push(terrain);
    this.buildings=data.cells.reduce((sum,c)=>sum+c.buildings.length,0);
    const box=new THREE.BoxGeometry(1,1,1),instances=new THREE.InstancedMesh(box,material(0xaaa99b,true),this.buildings),cellIds=new Float32Array(this.buildings),matrix=new THREE.Matrix4();
    let i=0;data.cells.forEach((c,index)=>c.buildings.forEach(([x,y,z,w,h,d])=>{matrix.makeScale(w,h,d);matrix.setPosition(c.center[0]+x,y+h/2,c.center[1]+z);instances.setMatrixAt(i,matrix);cellIds[i++]=index;}));
    box.setAttribute('lodCell',new THREE.InstancedBufferAttribute(cellIds,1));instances.instanceMatrix.needsUpdate=true;instances.computeBoundingSphere();this.root.add(instances);this.geometries.push(box);
    // Water only in released cells: no imaginary land or expanded playable coverage.
    const waterGeometry=new THREE.PlaneGeometry(1000,1000);waterGeometry.rotateX(-Math.PI/2);
    const waterMaterial=material(0x337f91);waterMaterial.roughness=.4;waterMaterial.metalness=.15;
    const water=new THREE.InstancedMesh(waterGeometry,waterMaterial,n);
    data.cells.forEach((c,index)=>water.setMatrixAt(index,new THREE.Matrix4().makeTranslation(c.center[0],.25,c.center[1])));
    waterGeometry.setAttribute('lodCell',new THREE.InstancedBufferAttribute(Float32Array.from({length:n},(_,j)=>j),1));water.instanceMatrix.needsUpdate=true;water.computeBoundingSphere();this.root.add(water);this.geometries.push(waterGeometry);
  }
  update(residents:ReadonlyMap<string,unknown>){
    const key=[...residents.keys()].sort().join(',');if(key===this.residentKey)return;
    this.residentKey=key;this.bytes.fill(0);for(const id of residents.keys()){const i=this.indices.get(id);if(i!==undefined)this.bytes[i]=255;}this.mask.needsUpdate=true;
  }
  snapshot(){return {cells:this.data.cells.length,buildings:this.buildings,batches:3,hiddenCells:this.bytes.filter(v=>v>0).length,farClip:distantTuning.far,fogFar:distantTuning.fogFar};}
  dispose(){this.root.removeFromParent();this.root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});this.geometries.forEach(g=>g.dispose());this.materials.forEach(m=>m.dispose());this.mask.dispose();this.coverage.dispose();}
}

export async function loadDistant(base:string,manifest:RegionalManifest,manifestHash:string,signal:AbortSignal){
  const response=await fetch(base+'distant.json',{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
  if(!response.ok)throw new Error('Distant scenery unavailable');
  const bytes=await response.arrayBuffer();if(bytes.byteLength>distantTuning.maxBytes)throw new Error('Distant scenery exceeds budget');
  const data=JSON.parse(new TextDecoder().decode(bytes)) as DistantData;validateDistant(data,manifest);
  if(data.sourceManifestSha256!==manifestHash)throw new Error('Distant scenery source mismatch; rebuild');
  return new DistantRegion(data);
}
