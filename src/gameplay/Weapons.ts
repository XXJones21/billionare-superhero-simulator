import {Vector3} from 'three';
export interface TrainingTarget {id:number;center:Vector3;position:Vector3;radius:number;health:number}
export interface Projectile {position:Vector3;velocity:Vector3;target:number;life:number}
export interface ShotTrace {start:Vector3;end:Vector3;hit:boolean;life:number}
export type Obstruction=(from:Vector3,to:Vector3)=>number|null;
export const weaponTuning={range:650,pulseCooldown:.3,guidedCooldown:1.2,guidedSpeed:100,turnRate:2.2,lockSeconds:.65,lockAngle:.16};
/** Analytic targets + swept projectiles; world occlusion supplied by the collision layer. */
export function sphereHit(from:Vector3,direction:Vector3,max:number,target:TrainingTarget):number|null {
 const delta=from.clone().sub(target.position),b=delta.dot(direction),c=delta.lengthSq()-target.radius**2,disc=b*b-c;if(disc<0)return null;const t=-b-Math.sqrt(disc);return t>=0&&t<=max?t:c<=0?0:null;
}
export class Weapons {
 targets:TrainingTarget[]=[];projectiles:Projectile[]=[];traces:ShotTrace[]=[];lockId:number|null=null;lockProgress=0;hits=0;shots=0;guidedShots=0;message='';
 private pulseWait=0;private guidedWait=0;private elapsed=0;
 constructor(readonly center:Vector3,private obstruction:Obstruction){}
 begin(){this.clear();this.hits=0;this.shots=0;this.guidedShots=0;this.elapsed=0;this.targets=[0,1,2].map(i=>{const p=this.center.clone().add(new Vector3(i*42, i*10, (i%2)*35));return {id:i,center:p.clone(),position:p,radius:7,health:3};});}
 clear(){this.targets=[];this.projectiles=[];this.traces=[];this.lockId=null;this.lockProgress=0;this.pulseWait=0;this.guidedWait=0;}
 get remaining(){return this.targets.filter(t=>t.health>0).length;}
 get target(){return this.targets.find(t=>t.id===this.lockId&&t.health>0);}
 step(dt:number,from:Vector3,direction:Vector3,enabled:boolean){
  this.elapsed+=dt;this.pulseWait=Math.max(0,this.pulseWait-dt);this.guidedWait=Math.max(0,this.guidedWait-dt);
  for(const t of this.targets)t.position.copy(t.center).add(new Vector3(Math.sin(this.elapsed*.4+t.id)*8,Math.sin(this.elapsed*.65+t.id)*3,0));
  let candidate:TrainingTarget|undefined,best=Math.cos(weaponTuning.lockAngle);
  if(enabled)for(const t of this.targets){if(t.health<=0)continue;const d=t.position.clone().sub(from),range=d.length(),dot=d.normalize().dot(direction),blocked=this.obstruction(from,t.position);if(range<weaponTuning.range&&dot>best&&(blocked===null||blocked>range-t.radius)){best=dot;candidate=t;}}
  if(candidate?.id!==this.lockId){this.lockId=candidate?.id??null;this.lockProgress=0;}else if(candidate)this.lockProgress=Math.min(1,this.lockProgress+dt/weaponTuning.lockSeconds);
  if(!enabled){this.lockId=null;this.lockProgress=0;}
  for(const p of this.projectiles){const target=this.targets.find(t=>t.id===p.target&&t.health>0);if(target){const current=p.velocity.clone().normalize(),desired=target.position.clone().sub(p.position).normalize(),angle=current.angleTo(desired),axis=new Vector3().crossVectors(current,desired);if(axis.lengthSq()>1e-8)current.applyAxisAngle(axis.normalize(),Math.min(angle,weaponTuning.turnRate*dt));p.velocity.copy(current).multiplyScalar(weaponTuning.guidedSpeed);}
   const delta=p.velocity.clone().multiplyScalar(dt),distance=delta.length(),end=p.position.clone().add(delta),world=this.obstruction(p.position,end);let nearest=world??distance+1,hit:TrainingTarget|undefined;
   for(const t of this.targets){if(t.health<=0)continue;const n=sphereHit(p.position,delta.clone().normalize(),distance,t);if(n!==null&&n<nearest){nearest=n;hit=t;}}
   if(hit){hit.health=Math.max(0,hit.health-3);this.hits++;p.life=0;this.message='Guided impact · drone secured';}else if(world!==null){p.life=0;this.message='Projectile intercepted by terrain / structure';}
   p.position.copy(end);p.life-=dt;
  }
  this.projectiles=this.projectiles.filter(p=>p.life>0);for(const trace of this.traces)trace.life-=dt;this.traces=this.traces.filter(t=>t.life>0);
 }
 pulse(from:Vector3,direction:Vector3,enabled:boolean,upgraded=false){if(!enabled||this.pulseWait>0)return;this.pulseWait=weaponTuning.pulseCooldown;this.shots++;const end=from.clone().addScaledVector(direction,weaponTuning.range),wall=this.obstruction(from,end);let nearest=wall??weaponTuning.range,hit:TrainingTarget|undefined;
  for(const t of this.targets){if(t.health<=0)continue;const n=sphereHit(from,direction,weaponTuning.range,t);if(n!==null&&n<nearest){nearest=n;hit=t;}}
  if(hit){hit.health=Math.max(0,hit.health-(upgraded?2:1));this.hits++;this.message=hit.health===0?'Drone secured':'Pulse hit';}else this.message=wall!==null?'Pulse stopped by terrain / structure':'Pulse missed';
  this.traces.push({start:from.clone(),end:from.clone().addScaledVector(direction,nearest),hit:!!hit,life:.12});
 }
 guided(from:Vector3,direction:Vector3,enabled:boolean){if(!enabled||this.guidedWait>0)return;if(this.lockProgress<1||!this.target){this.message='Hold aim on a visible drone to lock';return;}this.guidedWait=weaponTuning.guidedCooldown;this.guidedShots++;this.projectiles.push({position:from.clone(),velocity:direction.clone().multiplyScalar(weaponTuning.guidedSpeed),target:this.target.id,life:8});this.message='Guided projectile away';}
 snapshot(){return {targets:this.targets.map(t=>({id:t.id,position:t.position.toArray(),health:t.health})),remaining:this.remaining,lockId:this.lockId,lockProgress:this.lockProgress,hits:this.hits,shots:this.shots,guidedShots:this.guidedShots,projectiles:this.projectiles.length,message:this.message};}
}
