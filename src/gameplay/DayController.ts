import {Vector3} from 'three';
import type {Facility} from '../world/WorldDefinition';
export type DayPhase='AVAILABLE'|'ACTIVE'|'RESOLVED'|'FAILED'|'CLOSED';
export const dayTuning={incidentDeadline:150,boardDeadline:180,briefingCost:45,reward:3,upgradeCost:2};
export interface DayContext {position:Vector3;ceo:boolean;grounded:boolean}
/** Small session-only decision loop. Active simulation time, never wall-clock time. */
export class DayController {
 phase:DayPhase='AVAILABLE';seconds=0;credits=0;trust=3;upgraded=false;briefed=false;boardMissed=false;day=1;message='';
 constructor(readonly home:Facility,readonly company:Facility){}
 atOffice(context:DayContext){return context.ceo&&context.grounded&&[this.home,this.company].some(f=>f.office.distanceTo(context.position)<4);}
 start(briefFirst:boolean,context:DayContext){
  if(this.phase!=='AVAILABLE'||!this.atOffice(context))return;
  this.phase='ACTIVE';this.seconds=briefFirst?dayTuning.briefingCost:0;this.briefed=briefFirst;this.message=briefFirst?'Board briefed. Containment clock spent 45 seconds.':'Containment accepted. Return to an office for the board call.';
 }
 step(dt:number){if(this.phase!=='ACTIVE'&&this.phase!=='RESOLVED')return;this.seconds+=dt;
  if(!this.briefed&&!this.boardMissed&&this.seconds>=dayTuning.boardDeadline){this.boardMissed=true;this.trust=Math.max(0,this.trust-1);this.message='Board call missed · trust −1';}
  if(this.phase==='ACTIVE'&&this.seconds>=dayTuning.incidentDeadline){this.phase='FAILED';this.message='Containment window expired · drones remotely quarantined · no grant';}
 }
 resolve(){if(this.phase==='ACTIVE'){this.phase='RESOLVED';this.message='All drones secured. Return to an office in CEO Mode to debrief.';}}
 office(context:DayContext){
  if(!this.atOffice(context)){this.message='Use the office console on foot in CEO Mode.';return;}
  if((this.phase==='ACTIVE'||this.phase==='RESOLVED'||this.phase==='FAILED')&&!this.briefed&&!this.boardMissed){this.briefed=true;this.seconds+=dayTuning.briefingCost;this.step(0);this.message='Board briefing complete · 45 seconds spent';}
  if(this.phase==='RESOLVED'){this.credits=Math.min(9,this.credits+dayTuning.reward);this.trust=Math.min(5,this.trust+(this.briefed?1:0));this.phase='CLOSED';this.message='Debrief complete · 3 engineering credits. U installs the capacitor upgrade (2).';}
  else if(this.phase==='FAILED'){this.phase='CLOSED';this.message='Failure reviewed · no grant. K begins another day.';}
 }
 upgrade(context:DayContext){if(!this.atOffice(context)||this.phase!=='CLOSED')return;if(this.upgraded){this.message='Capacitor upgrade already installed.';return;}if(this.credits<dayTuning.upgradeCost){this.message='Need 2 engineering credits from a successful containment.';return;}this.credits-=dayTuning.upgradeCost;this.upgraded=true;this.message='Capacitor installed · pulse damage doubled (1 → 2).';}
 recovery(){if(this.phase==='ACTIVE'||this.phase==='RESOLVED'){this.phase='FAILED';this.credits=Math.max(0,this.credits-1);this.trust=Math.max(0,this.trust-1);this.message='Emergency recovery · containment failed · 1 credit repair / trust −1';}}
 next(context:DayContext){if(this.phase!=='CLOSED'||!this.atOffice(context))return;this.day++;this.phase='AVAILABLE';this.seconds=0;this.briefed=false;this.boardMissed=false;this.message='New responsibility available. Upgrade and credits retained for this session.';}
 snapshot(){return {phase:this.phase,seconds:this.seconds,credits:this.credits,trust:this.trust,upgraded:this.upgraded,briefed:this.briefed,boardMissed:this.boardMissed,day:this.day,message:this.message};}
}
