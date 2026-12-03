import * as T from 'three';

export const interiorPalette={ivory:0xd9cfb8,ceiling:0xc8c2af,graphite:0x202e31,petrol:0x28464a,walnut:0x694835,brass:0xa28b61,mint:0x91cbb6,linen:0xc0b797};
type Finish='walnut'|'graphite'|'brass'|'mint'|'linen'|'seam'|'light'|'leaf';
type Box={p:[number,number,number];s:[number,number,number];yaw:number};
/** Original architectural dressing, batched by finish. Coordinates are facility-local.
 * Floor inlays and surface details are cosmetic; bulky furnishings use the world's colliders.
 */
export class GraphicInterior {
 readonly root=new T.Group();
 private batches=new Map<Finish,Box[]>();
 box(finish:Finish,p:Box['p'],s:Box['s'],yaw=0){const batch=this.batches.get(finish)??[];batch.push({p,s,yaw});this.batches.set(finish,batch);}
 floor(x:number,z:number,w:number,d:number){
  for(let a=x-w/2;a<=x+w/2;a+=2)this.box('seam',[a,.015,z],[.018,.01,d]);
  for(let b=z-d/2;b<=z+d/2;b+=2)this.box('seam',[x,.015,b],[w,.01,.018]);
 }
 rug(x:number,z:number,w:number,d:number){this.box('graphite',[x,.028,z],[w,.02,d]);this.box('linen',[x,.041,z],[w-.16,.01,d-.16]);}
 wall(x:number,z:number,length:number,height:number){
  this.box('walnut',[x,height/2,z],[.1,height,length]);
  for(let a=z-length/2;a<z+length/2;a+=.65)this.box('brass',[x+.065,height/2,a],[.025,height,.025]);
  this.box('light',[x+.1,height-.15,z],[.035,.055,length]);
 }
 desk(x:number,z:number,w:number,top:number,d:number){
  this.box('walnut',[x,top-.07,z],[w,.14,d]);
  for(const a of [-1,1]){this.box('graphite',[x+a*(w/2-.5),(top-.14)/2,z],[.75,top-.14,d-.16]);for(let n=1;n<4;n++)this.box('brass',[x+a*(w/2-.5),n*(top-.14)/4,z+d/2-.05],[.48,.025,.02]);}
  this.box('graphite',[x,top+.035,z+.2],[w*.4,.035,d*.48]);
  this.box('linen',[x+w*.28,top+.06,z],[w*.17,.055,d*.4]);
 }
 sofa(x:number,z:number,w:number,depth:number,top:number){
  this.box('graphite',[x,.18,z],[w-.25,.36,depth-.18]);
  this.box('walnut',[x,.12,z+depth/2],[w,.2,.15]);
  for(let n=0;n<3;n++)this.box('linen',[x-w/2+(n+.5)*w/3,top*.53,z],[w/3-.065,top*.65,depth-.12]);
 }
 bench(x:number,z:number,w:number,top:number,d:number){
  this.box('graphite',[x,top/2,z],[w,top,d]);this.box('brass',[x,top+.03,z],[w+.08,.06,d+.08]);
  for(let a=x-w/2+.35;a<x+w/2;a+=1.4){this.box('seam',[a,top*.48,z+d/2+.02],[.022,top*.75,.025]);this.box('mint',[a+.38,top*.8,z+d/2+.03],[.2,.035,.035]);}
  for(let a=0;a<3;a++)this.box('walnut',[x-1.6+a*.9,top+.18,z],[.65,.3,.48]);
 }
 plant(x:number,z:number){
  this.box('graphite',[x,.4,z],[1.1,.8,1.1]);this.box('brass',[x,.78,z],[1.15,.05,1.15]);
  this.box('walnut',[x,1.3,z],[.09,1.2,.09]);
  for(let a=0;a<5;a++)this.box('leaf',[x+Math.sin(a*2.4)*.28,1.35+a*.2,z+Math.cos(a*2.4)*.28],[.85,.18,.55],a*.8);
 }
 pendant(x:number,z:number,w:number,ceiling:number){
  this.box('graphite',[x,ceiling-.45,z],[w,.12,.45]);this.box('light',[x,ceiling-.52,z],[w-.15,.045,.28]);
  for(const a of [-1,1])this.box('brass',[x+a*(w/2-.3),ceiling-.22,z],[.035,.4,.035]);
 }
 /** Text and simple line-art are authored at runtime, with no external texture requests. */
 panel(title:string,subtitle:string,x:number,y:number,z:number,width:number,yaw:number,technical=false){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;const c=canvas.getContext('2d')!;
  c.fillStyle=technical?'#172a30':'#ded2b7';c.fillRect(0,0,1024,640);c.strokeStyle=technical?'#87bba7':'#807358';c.lineWidth=2;
  for(let n=0;n<7;n++){c.beginPath();c.moveTo(60,460-n*30);c.lineTo(280,180+n*35);c.lineTo(540,300-n*20);c.lineTo(960,110+n*50);c.stroke();}
  c.fillStyle=technical?'#172a30':'#ded2b7';c.fillRect(40,465,944,145);c.fillStyle=technical?'#a2d3bd':'#263b3b';c.font='500 38px Segoe UI';c.fillText(title,60,523);c.font='22px Segoe UI';c.fillText(subtitle,60,570);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width*.625),new T.MeshBasicMaterial({map:texture}));mesh.position.set(x,y,z);mesh.rotation.y=yaw;this.root.add(mesh);
 }
 finish(){
  const colors:Record<Finish,number>={...interiorPalette,seam:0x746e60,light:0xe6dac0,leaf:0x51695a};
  const geometry=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  for(const [finish,boxes] of this.batches){
   const material=new T.MeshStandardMaterial({color:colors[finish],roughness:finish==='brass'?.45:.83,metalness:finish==='brass'?.35:.08,emissive:finish==='light'?0xdfd5b7:colors[finish],emissiveIntensity:finish==='light'?.6:.08});
   const mesh=new T.InstancedMesh(geometry,material,boxes.length);mesh.name='graphic-interior-'+finish;
   boxes.forEach((b,i)=>{rotation.setFromAxisAngle(axis,b.yaw);matrix.compose(new T.Vector3(...b.p),rotation,new T.Vector3(...b.s));mesh.setMatrixAt(i,matrix);});mesh.computeBoundingSphere();this.root.add(mesh);
  }
  return this.root;
 }
}
