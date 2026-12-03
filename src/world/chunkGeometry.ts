import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildingGeometry, collider, terrainGeometry } from './sfSample';
import { roadGeometry } from './roadGeometry';
import { towerSourceId } from './foundryTower';
import type { SolidBox } from './worldData';
import type { ChunkData } from './RegionStreamer';
import type { TriangleCollider } from './WorldDefinition';
export interface PreparedChunk {
 id:string;center:[number,number];land:ChunkData['land'];boxes:SolidBox[];meshes:TriangleCollider[];
 draws:{positions:Float32Array;normals:Float32Array;indices:Uint32Array|null;matrix:number[];color:number;roughness:number;metalness:number;unlit:boolean;doubleSide:boolean}[];
}
function buildChunk(data:ChunkData) {
 const group=new THREE.Group();group.position.set(data.center[0],0,data.center[1]);
 const terrain=terrainGeometry(data),meshes=[collider(data.id+':terrain',terrain)],boxes:SolidBox[]=[];
 group.add(new THREE.Mesh(terrain,new THREE.MeshStandardMaterial({color:0x969b86,roughness:1})));
 const buckets:THREE.BufferGeometry[][]=Array.from({length:8},()=>[]);
 for(const b of data.buildings){let hash=0;for(const c of b.id)hash=(hash*31+c.charCodeAt(0))|0;const roof=b.id==='sf:'+towerSourceId?169.458:b.roof;buckets[Math.abs(hash%8)].push(buildingGeometry({...b,roof}));}
 const colors=[0xc5bba6,0xa7b6b5,0x8a9f9e,0xe0d7c0,0xc1c0b4,0x748b92,0x9da49d,0xd3c8b6];
 buckets.forEach((parts,i)=>{if(!parts.length)return;const g=mergeGeometries(parts,false)!;parts.forEach(p=>p.dispose());group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:colors[i],roughness:.8})));meshes.push(collider(data.id+':buildings-'+i,g));});
 if(data.roads.length)group.add(new THREE.Mesh(roadGeometry(data.roads,data.terrain,data.extent),new THREE.MeshStandardMaterial({color:0x536163,roughness:1,side:THREE.DoubleSide})));
 const water=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),new THREE.MeshStandardMaterial({color:0x337f91,roughness:.4,metalness:.15}));water.rotation.x=-Math.PI/2;water.position.y=.25;group.add(water);
 for(const p of data.pads){boxes.push({...p,color:0x294d50});const mesh=new THREE.Mesh(new THREE.BoxGeometry(...p.size),new THREE.MeshStandardMaterial({color:0x294d50}));mesh.position.set(...p.center);group.add(mesh);const ring=new THREE.Mesh(new THREE.RingGeometry(3.6,3.9,32),new THREE.MeshBasicMaterial({color:0xc8ff9f,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(p.center[0],p.center[1]+.21,p.center[2]);group.add(ring);}
 return {group,meshes,boxes};
}

/** CPU-only work, safe in a module worker. No renderer or document access. */
export function prepareChunk(data:ChunkData):PreparedChunk {
 const built=buildChunk(data),draws:PreparedChunk['draws']=[];
 for(const child of built.group.children){if(!(child instanceof THREE.Mesh))continue;child.updateMatrix();const g=child.geometry as THREE.BufferGeometry,m=child.material as THREE.MeshStandardMaterial;
 draws.push({positions:new Float32Array(g.getAttribute('position').array),normals:new Float32Array(g.getAttribute('normal').array),indices:g.index?new Uint32Array(g.index.array):null,matrix:child.matrix.toArray(),color:m.color.getHex(),roughness:m.roughness??1,metalness:m.metalness??0,unlit:m instanceof THREE.MeshBasicMaterial,doubleSide:m.side===THREE.DoubleSide});g.dispose();m.dispose();}
 return {id:data.id,center:data.center,land:data.land,boxes:built.boxes,meshes:built.meshes,draws};
}
export function restoreChunk(data:PreparedChunk):THREE.Group {
 const group=new THREE.Group();group.position.set(data.center[0],0,data.center[1]);
 for(const d of data.draws){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.positions,3));g.setAttribute('normal',new THREE.BufferAttribute(d.normals,3));if(d.indices)g.setIndex(new THREE.BufferAttribute(d.indices,1));
 const options={color:d.color,side:d.doubleSide?THREE.DoubleSide:THREE.FrontSide};const m=d.unlit?new THREE.MeshBasicMaterial(options):new THREE.MeshStandardMaterial({...options,roughness:d.roughness,metalness:d.metalness});const mesh=new THREE.Mesh(g,m);mesh.applyMatrix4(new THREE.Matrix4().fromArray(d.matrix));group.add(mesh);}
 return group;
}
