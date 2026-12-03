import * as THREE from 'three';
import type { Facility } from '../world/WorldDefinition';
import type { EquipmentController } from '../player/EquipmentController';

/** Cosmetic assembly rig. Never controls equipment completion or collision. */
export class AssemblyBay {
 readonly root=new THREE.Group();
 private arms:THREE.Group[]=[];
 private plates:THREE.Mesh[]=[];
 private armor=new THREE.Group();
 private target=new THREE.Vector3();
 private previousBusy=false;
 constructor(private facility:Facility,camera?:THREE.Camera) {
  this.root.position.copy(facility.station.position);this.root.position.y=facility.floorY;this.root.rotation.y=facility.yaw;
  const shell=new THREE.MeshStandardMaterial({color:0xc8d5c7,metalness:.6,roughness:.34});
  const dark=new THREE.MeshStandardMaterial({color:0x183a43,metalness:.5,roughness:.5});
  const copper=new THREE.MeshStandardMaterial({color:0xb77a51,metalness:.7,roughness:.35});
  const lamp=new THREE.MeshBasicMaterial({color:0x8eeada});
  const box=(parent:THREE.Object3D,size:number[],position:number[],material:THREE.Material)=>{
   const m=new THREE.Mesh(new THREE.BoxGeometry(...size as [number,number,number]),material);m.position.set(...position as [number,number,number]);parent.add(m);return m;
  };
  for(const sign of [-1,1])for(const side of [-1,1]) {
   const base=new THREE.Group();base.position.set(sign*2.5,.2,side*2.3);this.root.add(base);
   const shoulder=new THREE.Group();shoulder.position.y=.25;shoulder.rotation.y=-sign*side*Math.PI/4;base.add(shoulder);
   box(shoulder,[.24,1.1,.28],[0,.55,0],copper);
   const joint=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),dark);joint.position.y=1.05;shoulder.add(joint);
   const elbow=new THREE.Group();elbow.position.y=1.05;shoulder.add(elbow);
   box(elbow,[.2,.22,1.4],[0,0,-.65],shell);box(elbow,[.45,.12,.3],[0,0,-1.36],copper);
   box(elbow,[.25,.04,.09],[0,-.075,-1.42],lamp);this.arms.push(elbow);
  }
  // Original armor silhouette on the rear dock, not a licensed suit replica.
  const pieces=[
   {size:[.28,.3,.32],p:[0,1.75,0]}, {size:[.27,.07,.018],p:[-.005,1.8,-.171]},
   {size:[.62,.48,.34],p:[0,1.29,0]}, {size:[.32,.25,.28],p:[0,.92,0]},
   {size:[.19,.58,.22],p:[-.19,.48,0]}, {size:[.19,.58,.22],p:[.19,.48,0]},
   {size:[.19,.52,.22],p:[-.48,1.1,0]}, {size:[.19,.52,.22],p:[.48,1.1,0]},
  ];
  pieces.forEach((piece,i)=>{
   const mesh=box(this.root,piece.size,piece.p,i===1?lamp:shell);mesh.userData.rest=new THREE.Vector3(...piece.p as [number,number,number]);this.plates.push(mesh);
  });
  box(this.root,[.9,.12,.7],[2.5,.06,0],dark);
  // Compact, original first-person gauntlets communicate equipped state physically.
  for(const side of camera?[-1,1]:[]) {
   const forearm=box(this.armor,[.15,.14,.4],[side*.38,-.37,-.52],shell);forearm.rotation.z=-side*.2;
   box(this.armor,[.08,.025,.2],[side*.38,-.29,-.49],dark);
   box(this.armor,[.025,.012,.14],[side*.38,-.274,-.49],lamp);
  }
  this.armor.visible=false;camera?.add(this.armor);
 }
 update(equipment:EquipmentController,playerPosition:THREE.Vector3,motion=true) {
  const active=playerPosition.distanceTo(this.facility.station.position)<12;
  if(equipment.busy&&active&&!this.previousBusy) {
   this.target.copy(playerPosition).sub(this.root.position).applyAxisAngle(new THREE.Vector3(0,1,0),-this.facility.yaw);this.target.y=0;
  }
  this.previousBusy=equipment.busy&&active;
  const bodyAmount=motion?equipment.visualAmount:(equipment.equipped?1:0);
  const amount=equipment.busy&&!active?(equipment.equipped?1:0):bodyAmount;
  const travel=THREE.MathUtils.smoothstep(amount,.12,.85);
  const pulse=equipment.busy&&active&&motion?Math.sin(equipment.progress*Math.PI):0;
  for(let i=0;i<this.arms.length;i++){this.arms[i].rotation.x=-.1-pulse*.7;this.arms[i].rotation.z=(i%2?1:-1)*pulse*.2;}
  this.plates.forEach((mesh,i)=>{
   const rest=mesh.userData.rest as THREE.Vector3;
   mesh.position.copy(rest).applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);mesh.position.x+=2.5*(1-travel)+this.target.x*travel;
   mesh.position.z+=this.target.z*travel;
   mesh.rotation.y=Math.PI/2;
   mesh.visible=amount<.87;
   if(equipment.busy&&active&&motion)mesh.position.y+=Math.sin(equipment.progress*Math.PI*2+i)*.03;
  });
  this.armor.visible=equipment.equipped || (equipment.state==='EQUIPPING'&&bodyAmount>.7);
  this.armor.position.y=motion?-.12*(1-bodyAmount):0;
 }
}
