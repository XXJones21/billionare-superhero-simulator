import * as THREE from 'three';
import {GraphicInterior,interiorPalette as palette} from '../presentation/GraphicInterior';
import type { Facility } from './WorldDefinition';
import type { SolidBox } from './worldData';
import {collider} from './sfSample';

export function createEstate(center:[number,number,number],foundationDepth=20) {
 const group=new THREE.Group();group.position.set(...center);const boxes:SolidBox[]=[];
 const stone=new THREE.MeshStandardMaterial({color:palette.ivory,roughness:.9,emissive:palette.ivory,emissiveIntensity:.06}),steel=new THREE.MeshStandardMaterial({color:palette.graphite,roughness:.7,emissive:palette.graphite,emissiveIntensity:.08}),wood=new THREE.MeshStandardMaterial({color:palette.walnut,roughness:.8}),glass=new THREE.MeshStandardMaterial({color:0x85b6b4,transparent:true,opacity:.12,depthWrite:false,roughness:.2});
 const add=(id:string,p:[number,number,number],size:[number,number,number],material=stone,solid=true)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);mesh.position.set(...p);group.add(mesh);if(solid)boxes.push({id:'estate-'+id,center:p,size,color:0});return mesh;};
 const floor=add('floor',[0,-.15,0],[90,.3,70],stone,false);floor.updateMatrix();const g=floor.geometry.clone().applyMatrix4(floor.matrix);const meshes=[collider('estate-floor',g)];g.dispose();
 add('foundation',[0,-foundationDepth/2-.3,0],[90,foundationDepth,70],stone);
 add('roof',[-16,6,0],[54,.4,42],stone);
 add('back',[-42,3,0],[.4,6,42],stone);
 for(const z of [-20.8,20.8]){add('window-'+z,[-16,3,z],[52,5.8,.2],glass);add('sill-'+z,[-16,.4,z],[52,.8,.5],stone);for(const x of [-41,-28,-12,0,10])add('post-'+x+'-'+z,[x,3,z],[.3,6,.5],steel);}
 for(const x of [-12,10])for(const sign of [-1,1])add('partition-'+x+'-'+sign,[x,3,sign*12],[.3,6,18],stone);
 for(const x of [-12,10])add('lintel-'+x,[x,5.3,0],[.4,1.4,6],wood);
 for(const z of [-34.5,34.5])add('rail-'+z,[0,.6,z],[90,1.2,.3],steel);
 for(const x of [-44.5,44.5])add('rail-'+x,[x,.6,0],[.3,1.2,70],steel);
 add('desk',[-29,.8,-10],[6,1.6,2.5],wood).visible=false;add('screen',[-29,1.9,-10.8],[2.6,1,.15],steel);
 add('sofa',[-30,.65,10],[8,1.3,3],steel).visible=false;add('table',[-30,.4,5.5],[4,.8,2],wood).visible=false;
 for(const z of [-10,10]){add('bench-'+z,[-1,.8,z],[8,1.6,3],steel).visible=false;add('bench-top-'+z,[-1,1.65,z],[8.2,.1,3.2],wood);}
 for(const x of [-5.5,-.5])for(const z of [-2.3,2.3])add('robot-'+x+'-'+z,[x,.2,z],[.65,.4,.65],steel);
 const ring=(x:number,r:number,color:number)=>{const mesh=new THREE.Mesh(new THREE.RingGeometry(r,r+.2,64),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.035,0);group.add(mesh);};ring(-30,1.2,0xe2b96f);ring(-3,1.4,0x8be9dd);ring(30,5,0xd5f3ac);
 for(const z of [-7,7])add('path-'+z,[30,.025,z],[20,.04,.15],wood,false);
 if(typeof document!=='undefined')for(const [text,x,y,width] of [['HILLSIDE / PRIVATE WORKSHOP',-41.6,3.6,7],['ASSEMBLY / V',-11.7,5.25,5],['FLIGHT TERRACE',9.75,5.3,5]] as const){const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#24464c';ctx.fillRect(0,0,1024,160);ctx.fillStyle='#d5f3ac';ctx.font='600 56px Segoe UI';ctx.textAlign='center';ctx.fillText(text,512,104);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*160/1024),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));mesh.position.set(x,y,0);mesh.rotation.y=x < -40?Math.PI/2:-Math.PI/2;group.add(mesh);}
 const dressing=new GraphicInterior();
 dressing.floor(0,0,89,69);dressing.wall(-41.72,0,40,5.6);
 dressing.rug(-30,8,13,12);dressing.desk(-29,-10,6,1.6,2.5);dressing.desk(-30,5.5,4,.8,2);dressing.sofa(-30,10,8,3,1.3);
 for(const z of [-10,10])dressing.bench(-1,z,8,1.6,3);
 for(const x of [-29,-1])for(const z of [-6,6])dressing.pendant(x,z,8,5.8);
 dressing.panel('HILLSIDE / RESIDENCE','PRIVATE COLLECTION  ·  BAY STUDY 01',-41.58,3.1,9,8,Math.PI/2);
 dressing.panel('FOUNDRY / RESEARCH','ASSEMBLY & FIELD OPERATIONS',-11.81,3,-10,5,Math.PI/2,true);
 dressing.plant(-39,17);add('planter',[-39,1.15,17],[1.3,2.3,1.3],steel).visible=false;
 // Rest area sits beyond the established walking route and marker.
 add('bed',[-34,.4,-18],[5,.8,3.6],wood);dressing.box('linen',[-34,.86,-18],[4.8,.12,3.4]);dressing.box('graphite',[-34,1.1,-19.6],[5,1.8,.15]);
 for(const x of [-35.2,-32.8])dressing.box('linen',[x,1,-19],[1.7,.2,.65]);
 group.add(dressing.finish());
 const fill=new THREE.PointLight(0xffe6bc,40,30,1.5);fill.position.set(-29,4.6,0);group.add(fill);
 const point=(x:number,z=0)=>new THREE.Vector3(center[0]+x,center[1]+.93,center[2]+z);
 const facility:Facility={id:'hillside-estate',activities:{meal:point(-30,2.5),bed:point(-37,-15)},floorY:center[1],yaw:0,office:point(-30),station:{id:'estate-assembly',position:point(-3),radius:1.8},terrace:point(30)};
 return {group,boxes,meshes,facility,offset:new THREE.Vector3(...center)};
}
