import {Vector3} from 'three';
import type {Facility} from '../world/WorldDefinition';
export type JourneyPhase='PREPARE'|'TO_COMPANY'|'RETURN_HOME'|'SECURE_SUIT'|'COMPLETE';
export class JourneyController {
 phase:JourneyPhase='PREPARE';seconds=0;distance=0;completed=0;
 private previous?:Vector3;
 constructor(readonly home:Facility,readonly company:Facility){}
 get target(){return this.phase==='TO_COMPANY'||this.phase==='PREPARE'?{name:'Company · Foundry Tower',position:this.company.terrace}:{name:'Home · Hillside estate',position:this.home.terrace};}
 get message(){return ({PREPARE:'Home → company → home · suit up and launch from the estate',TO_COMPANY:'Land gently on the Foundry terrace',RETURN_HOME:'Company reached · return to the hillside estate',SECURE_SUIT:'Home reached · return to the bay and remove the suit',COMPLETE:'Round trip complete · free exploration available'})[this.phase];}
 step(position:Vector3,mode:string,landing:string|null,equipment:string,dt:number){
  const active=this.phase!=='PREPARE'&&this.phase!=='COMPLETE';
  if(active){this.seconds+=dt;if(this.previous)this.distance+=position.distanceTo(this.previous);}
  this.previous=position.clone();
  if(this.phase==='PREPARE'&&equipment==='HERO'&&mode==='AIRBORNE'&&position.distanceTo(this.home.terrace)<100)this.phase='TO_COMPANY';
  else if(this.phase==='TO_COMPANY'&&mode==='GROUNDED'&&landing==='safe'&&position.distanceTo(this.company.terrace)<8)this.phase='RETURN_HOME';
  else if(this.phase==='RETURN_HOME'&&mode==='GROUNDED'&&landing==='safe'&&position.distanceTo(this.home.terrace)<8)this.phase='SECURE_SUIT';
  else if(this.phase==='SECURE_SUIT'&&equipment==='CEO'&&mode==='GROUNDED'&&position.distanceTo(this.home.station.position)<3){this.phase='COMPLETE';this.completed++;}
 }
 reset(){this.phase='PREPARE';this.seconds=0;this.distance=0;this.previous=undefined;}
 snapshot(){return {phase:this.phase,seconds:this.seconds,distance:this.distance,completed:this.completed,message:this.message};}
}
