import * as THREE from 'three';
import {GraphicInterior,interiorPalette as palette} from '../presentation/GraphicInterior';
import type { SolidBox } from './worldData';
import type { ActivityRoom, Facility, TriangleCollider } from './WorldDefinition';

export const towerSourceId='201006.0001309:0';
export const towerFrame={x:658.604,z:-148.588,yaw:-Math.atan2(36.718,37.714)};
export function towerPoint(x:number,y:number,z:number) {
  return new THREE.Vector3(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),towerFrame.yaw).add(new THREE.Vector3(towerFrame.x,0,towerFrame.z));
}

/** Authored architecture registered to a source footprint. No player ability rules. */
export function createTower(sourceRoof:number) {
  const floorY=sourceRoof-6;
  const group=new THREE.Group(),boxes:SolidBox[]=[];
  const materials=new Map<string,THREE.MeshStandardMaterial>();
  function box(id:string,center:[number,number,number],size:[number,number,number],color:number,solid=true,glass=false) {
    const position=towerPoint(center[0],floorY+center[1],center[2]);
    if(solid)boxes.push({id:'foundry-'+id,center:position.toArray() as [number,number,number],size,color,yaw:towerFrame.yaw});
    const key=color+':'+glass;
    if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:glass?.2:.68,metalness:glass?.15:.18,transparent:glass,opacity:glass?.13:1,depthWrite:!glass,emissive:glass?0:color,emissiveIntensity:glass?0:.06}));
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),materials.get(key));mesh.position.copy(position);mesh.rotation.y=towerFrame.yaw;group.add(mesh);return mesh;
  }
  const steel=palette.graphite,cream=palette.ivory,copper=palette.brass;
  const floor=box('floor',[0,-.15,0],[50,.3,32],cream,false);
  floor.updateMatrixWorld();
  const floorGeometry=floor.geometry.clone().applyMatrix4(floor.matrixWorld);
  const floorCollider:TriangleCollider={id:'foundry-floor',vertices:new Float32Array(floorGeometry.getAttribute('position').array),indices:new Uint32Array(floorGeometry.index!.array)};
  floorGeometry.dispose();
  box('workshop-floor',[.5,.006,0],[14.5,.012,30.8],palette.petrol,false);
  box('terrace-floor',[16.5,.008,0],[17,.016,31],0x91a49a,false);
  box('ceiling',[-8,5.4,0],[34,.4,32],palette.ceiling);
  box('back-wall',[-24.75,2.7,0],[.5,5.4,32],steel);
  for(const z of [-15.75,15.75]) {
    box('sill-'+z,[-8,.4,z],[34,.8,.5],steel);
    box('glazing-'+z,[-8,2.95,z],[34,4.3,.18],0x8dd9db,true,true);
    box('crown-'+z,[-8,5.85,z],[35,.45,.6],copper);
    box('terrace-rail-'+z,[16.6,.6,z],[16.8,1.2,.25],steel);
    for(const x of [-24,-16,-7,1,8])box('mullion-'+x+'-'+z,[x,2.7,z],[.2,5.4,.5],steel);
  }
  // Wide, unobstructed 5.6 m door between lounge and bay; 6 m terrace opening.
  for(const [x,half] of [[-7,2.8],[8,3]]) {
    for(const sign of [-1,1])box('partition-'+x+'-'+sign,[x,2.7,sign*(half+(16-half)/2)],[.3,5.4,16-half],steel);
    box('lintel-'+x,[x,4.8,0],[.4,1.2,half*2],copper);
  }
  box('terrace-end-rail',[24.7,.6,0],[.25,1.2,32],steel);
  // Original office furniture, kept out of the straight workshop route.
  box('desk',[-19,.85,-8],[5,1.7,2.2],0x875d41).visible=false;
  box('desk-screen',[-19,1.85,-8.5],[2.2,.9,.12],0x162c34);
  box('sofa',[-18,.55,9],[6,1.1,2.4],0x49646a).visible=false;
  box('sofa-back',[-18,1.15,10],[6,1.1,.5],steel);
  box('table',[-18,.45,5.4],[3,.9,1.5],0xb89872).visible=false;
  for(const z of [-9,9]) {
    box('workbench-'+z,[1,.8,z],[7,1.6,2.6],steel).visible=false;
    box('workbench-top-'+z,[1,1.65,z],[7.2,.1,2.8],copper);
  }
  for(const x of [-2.5,2.5])for(const z of [-2.3,2.3])box('assembly-mount-'+x+'-'+z,[x,.2,z],[.65,.4,.65],steel);
  // Approach lighting and crown remain legible from outside.
  for(const z of [-13.5,13.5])box('light-strip-'+z,[0,5.12,z],[28,.08,.15],0xccefdc,false);
  for(const z of [-5,5])box('path-'+z,[16.5,.022,z],[14,.025,.12],0xcef5aa,false);
  const pad=new THREE.Mesh(new THREE.RingGeometry(4.2,4.38,64),new THREE.MeshBasicMaterial({color:0xd5f3ac,side:THREE.DoubleSide}));
  pad.rotation.x=-Math.PI/2;pad.position.copy(towerPoint(17,floorY+.03,0));group.add(pad);
  const dock=new THREE.Mesh(new THREE.RingGeometry(1.35,1.48,48),new THREE.MeshBasicMaterial({color:0x8be9dd,side:THREE.DoubleSide}));
  dock.rotation.x=-Math.PI/2;dock.position.copy(towerPoint(0,floorY+.025,0));group.add(dock);
  function sign(text:string,x:number,y:number,z:number,width:number,rotation=-Math.PI/2) {
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;
    const ctx=canvas.getContext('2d')!;ctx.fillStyle='#153439';ctx.fillRect(0,0,1024,192);ctx.fillStyle='#d8edbf';ctx.font='600 56px Segoe UI';ctx.textAlign='center';ctx.fillText(text,512,115);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*192/1024),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
    mesh.position.copy(towerPoint(x,floorY+y,z));mesh.rotation.y=towerFrame.yaw+rotation;group.add(mesh);
  }
  sign('FOUNDRY  /  EXECUTIVE LAB',-24.3,3.6,0,5.5,Math.PI/2);
  sign('01  /  ASSEMBLY',3.4,3.55,0,5.5);
  sign('02  /  FLIGHT TERRACE',7.76,4.85,0,5.6);
  sign('FOUNDRY',24.9,-2.2,0,15,Math.PI/2);
  // Fictional upper floors, kept above the source roof and within the tower footprint.
  const lift=towerPoint(-11,floorY+.93,-10);
  box('lift-door',[-11,1.7,-13],[3.8,3.4,.22],0x80958f);
  sign('LIFT / V',-11,3.9,-12.85,3.5,0);
  const rooms:ActivityRoom[]=[],roomFloors:TriangleCollider[]=[];
  for(const [index,id,name] of [[0,'boardroom','STRATEGY / BOARDROOM'],[1,'studio','RESEARCH / STUDIO'],[2,'lounge','DINING / LOUNGE']] as const){
    const y=8+index*7;
    const roomFloor=box(id+'-floor',[-8,y-.2,0],[34,.4,32],0xc5b89b,false);
    roomFloor.updateMatrixWorld();const geo=roomFloor.geometry.clone().applyMatrix4(roomFloor.matrixWorld);roomFloors.push({id:'foundry-'+id+'-floor',vertices:new Float32Array(geo.getAttribute('position').array),indices:new Uint32Array(geo.index!.array)});geo.dispose();
    box(id+'-ceiling',[-8,y+5.4,0],[34,.4,32],0xb7c5b9);
    const fill=new THREE.PointLight(0xffe9ca,95,35,1.3);fill.position.copy(towerPoint(-10,floorY+y+4,0));group.add(fill);
    for(const z of [-7,7]){const lamp=box(id+'-lamp-'+z,[-10,y+5.12,z],[10,.08,.5],0xf0ead6,false);lamp.material=lamp.material.clone();lamp.material.emissive.setHex(0xf3eddc);lamp.material.emissiveIntensity=.8;}
    for(const x of [-24.8,8.8])box(id+'-wall-'+x,[x,y+2.7,0],[.4,5.4,32],steel);
    for(const z of [-15.8,15.8]){
      box(id+'-sill-'+z,[-8,y+.4,z],[34,.8,.4],steel);
      box(id+'-window-'+z,[-8,y+3,z],[34,4.4,.16],0x8dd9db,true,true);
      for(const x of [-23,-15,-7,1,8])box(id+'-frame-'+x+z,[x,y+2.7,z],[.18,5.4,.3],steel);
    }
    box(id+'-lift',[-11,y+1.7,-13],[3.8,3.4,.22],0x80958f);
    box(id+'-table',[-11,y+.4,0],[8,.8,2.5],0x875d41);
    // Seat at the clear head of the table; its back provides a physical landmark.
    box(id+'-chair',[-17,y+.225,0],[1.2,.45,1.2],0x49646a,false);
    box(id+'-chair-back',[-17.7,y+1.1,0],[.2,1.3,1.2],steel);
    box(id+'-screen',[-2,y+2.5,0],[.15,2.8,5],0x162c34);
    sign(name,-23.9,y+3.5,0,10,Math.PI/2);
    sign('LIFT / V',-11,y+3.9,-12.85,3.5,0);
    rooms.push({id,name,center:towerPoint(-8,floorY+y+.93,0),floorY:floorY+y,lift:towerPoint(-11,floorY+y+.93,-10),seat:towerPoint(-17,floorY+y+.93,0)});
  }
  const dressing=new GraphicInterior();
  dressing.root.position.copy(towerPoint(0,floorY,0));dressing.root.rotation.y=towerFrame.yaw;
  dressing.floor(0,0,49,31);dressing.wall(-24.42,0,30,5.05);
  dressing.rug(-18,8,10,9);dressing.desk(-19,-8,5,1.7,2.2);dressing.sofa(-18,9,6,2.4,1.1);dressing.desk(-18,5.4,3,.9,1.5);
  for(const z of [-9,9])dressing.bench(1,z,7,1.6,2.6);
  for(const x of [-18,0])for(const z of [-6,6])dressing.pendant(x,z,6,5.2);
  dressing.panel('FOUNDRY / PRIVATE OFFICE','SAN FRANCISCO  ·  MARKET STREET',-24.29,2.8,-8,6,Math.PI/2);
  dressing.panel('ENGINEERING / SYSTEMS','ASSEMBLY LAB  ·  TECH ARCHETYPE',-6.81,2.8,-9,4.2,Math.PI/2,true);
  dressing.plant(-22,12.7);box('planter',[-22,1.15,12.7],[1.3,2.3,1.3],palette.graphite).visible=false;
  for(const x of [-11,0]){dressing.box('brass',[x,2.45,-12.85],[.035,4.5,.04]);}
  group.add(dressing.finish());
  const officeLight=new THREE.PointLight(0xffe6bc,36,23,1.5);officeLight.position.copy(towerPoint(-18,floorY+4,0));group.add(officeLight);
  const facility:Facility={id:'foundry-tower',activities:{meal:towerPoint(-18,floorY+.93,2.5)},floorY,yaw:towerFrame.yaw,
    lift,rooms,
    office:towerPoint(-18,floorY+.93,0),station:{id:'foundry-assembly',position:towerPoint(0,floorY+.93,0),radius:1.8},terrace:towerPoint(17,floorY+.93,0)};
  return {group,boxes,meshes:[floorCollider,...roomFloors],facility,truncatedRoof:floorY-.25};
}
