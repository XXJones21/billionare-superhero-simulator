import {CanvasTexture,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import type {Facility} from '../world/WorldDefinition';
export function activityMarkers(facilities:Facility[]){const root=new Group();for(const f of facilities){
 for(const [kind,position] of Object.entries(f.activities??{})){if(!position)continue;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d')!;c.fillStyle='#17373d';c.fillRect(0,0,512,128);c.strokeStyle='#dbedb2';c.lineWidth=6;c.strokeRect(3,3,506,122);c.fillStyle='#dbedb2';c.font='bold 32px sans-serif';c.textAlign='center';c.fillText(kind==='bed'?'REST / L':'DINING / L',256,76);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;const mesh=new Mesh(new PlaneGeometry(3.5,.875),new MeshBasicMaterial({map:texture,side:DoubleSide}));mesh.rotation.x=-Math.PI/2;mesh.rotation.z=-f.yaw;mesh.position.copy(position);mesh.position.y=f.floorY+.04;root.add(mesh);
 }}return root;}
