import {DAY,HOUR,WEEK,GameClock} from './GameClock';
import {mondayIds,nextPreparation} from './Monday';
import {Needs} from './Needs';
import {Ledger} from './Ledger';
import {Reputation} from './Reputation';
import {appointments,working,type Appointment} from './Schedule';
import {project,type Project,projectTypes} from './Company';
export type ActivityKind='meal'|'sleep'|'work'|'meeting'|'prepare'|'scan';
export interface Activity {kind:ActivityKind;end:number;appointment?:string;live?:boolean;decision?:'team'|'delivery'}
export interface LifeContext {ceo:boolean;grounded:boolean;office:boolean;meal:boolean;bed:boolean;company:boolean;anchor:'home'|'company';companyMeters?:number;survey?:boolean;room?:'boardroom'|'studio'|'lounge'}
export interface Incident {id:string;start:number;end:number;status:'upcoming'|'available'|'traveling'|'active'|'success'|'failed'|'dispatched';seconds:number;witnessed:boolean}
export class Simulation {
 clock=new GameClock();needs=new Needs();ledger=new Ledger();reputation=new Reputation();
 agenda:Appointment[]=[];projects:Project[]=[];incidents:Incident[]=[];activity:Activity|null=null;
 settled:string[]=['w1-budget'];generatedWeek=-1;anchor:'home'|'company'='home';upgraded=false;
 message='Welcome home. Review Monday, then choose how to spend your time.';
 interrupted=false;debugUsed=false;revision=0;
 constructor(){this.ensureWeek();}
 private ensureWeek(){while(this.generatedWeek<Math.floor(this.clock.seconds/WEEK)){
  const w=++this.generatedWeek;this.agenda.push(...appointments(w));
  for(const [d,h,witnessed] of [[0,17,true],[1,15,true],[3,16,true],[5,12,false]] as const){const start=w*WEEK+d*DAY+h*HOUR;this.incidents.push({id:`w${w}-incident-${d}`,start,end:start+2*HOUR,status:'upcoming',seconds:0,witnessed});}
 }}
 private once(id:string,fn:()=>void){if(this.settled.includes(id))return;this.settled.push(id);fn();this.revision++;}
 get activeIncident(){return this.incidents.find(i=>i.status==='active');}
 get travelingIncident(){return this.incidents.find(i=>i.status==='traveling');}
 get alert(){return this.incidents.find(i=>i.status==='available');}
 private reaction(id:string,audience:'ego'|'ceo'|'hero'|'board',delta:number,reason:string){this.reputation.change(id,this.clock.seconds,audience,delta,reason);}
 step(dt:number,strenuous=false){if(!Number.isFinite(dt)||dt<0)throw new Error('Invalid physical time');this.advanceTo(this.clock.seconds+dt*this.clock.rate,false,strenuous);
  const active=this.activeIncident;if(active){active.seconds+=dt;if(active.seconds>=150)this.finishIncident(false,'Containment expired; remote quarantine completed.');}}
 /** All time advances resolve the same chronological boundaries. A bounded minute slice integrates work calendars. */
 advanceTo(target:number,interrupt=true,strenuous=false){
  if(!Number.isFinite(target)||target<this.clock.seconds||target-this.clock.seconds>WEEK)throw new Error('Choose a forward interval of at most seven days.');
  if(this.activeIncident&&target-this.clock.seconds>this.clock.rate)throw new Error('Finish or dispatch the active encounter before skipping time.');
  this.interrupted=false;
  while(this.clock.seconds<target-1e-7){
   const now=this.clock.seconds;
   const boundaries=[target,(Math.floor(now/60)+1)*60,(Math.floor(now/WEEK)+1)*WEEK];
   if(this.activity)boundaries.push(this.activity.end);
   for(const a of this.agenda)if(['open','attending','delegated'].includes(a.status)){if(a.start>now)boundaries.push(a.start);if(a.end>now)boundaries.push(a.end);}
   for(const i of this.incidents){if(i.status==='upcoming'&&i.start>now)boundaries.push(i.start);if(['available','traveling'].includes(i.status)&&i.end>now)boundaries.push(i.end);}
   for(const p of this.projects)if(!p.done&&(p.lead==='fabricator'||working(now)))boundaries.push(now+p.remaining);
   const next=Math.min(...boundaries.filter(n=>n>now+1e-7)),elapsed=next-now;
   this.needs.advance(elapsed,this.activity?.kind==='sleep',strenuous);
   for(const p of this.projects)if(!p.done&&(p.lead==='fabricator'||working(now)))p.remaining=Math.max(0,p.remaining-elapsed);
   this.clock.advance(elapsed);this.ensureWeek();
   if(this.activity&&this.activity.end<=next+1e-7){const a=this.activity;this.activity=null;
    if(a.kind==='scan')this.once(mondayIds.scan,()=>{this.message='North Beach relay verified. North approach clear; field report attached to Today.';});
    if(a.kind==='meal')this.needs.meal();
    if(a.kind==='work')this.once(`work-${a.end}`,()=>this.reaction(`work-${a.end}`,'ego',-1,'Completed focused personal research'));
    if(a.appointment){const ap=this.agenda.find(p=>p.id===a.appointment);if(ap){if(a.live&&!a.decision){ap.status='missed';this.reaction(ap.id+'-no-decision','board',-4,'Review ended without a decision');}else{ap.status='completed';this.meetingResult(ap,false);}}}
    this.message=a.live&&a.kind==='meeting'&&!a.decision?'Review ended without your decision · attendance missed':`${a.kind} complete · ${this.clock.label}`;this.revision++;
   }
   for(const p of this.projects)if(!p.done&&p.remaining<1e-7){p.done=true;this.once(p.id+'-complete',()=>{if(p.title==='Capacitor II')this.upgraded=true;this.ledger.stake+=p.lead==='engineering'?1_000_000:400_000;this.reaction(p.id,'board',3,p.title+' delivered');this.message=p.title+' complete; team delivered the promised result.';});}
   let decision=false;
   for(const a of this.agenda){
    if(a.status==='open'&&Math.abs(a.start-next)<1e-6)decision=true;
    if(a.end<=next&&a.status==='delegated'){a.status='completed';this.meetingResult(a,true);}
    else if(a.end<=next&&a.status==='open'){a.status='missed';this.once(a.id+'-miss',()=>{this.reaction(a.id,'board',-4,'Missed '+a.title);if(a.public)this.reaction(a.id,'ceo',-5,'Public presentation missed');});}
   }
   for(const i of this.incidents){if(i.status==='upcoming'&&i.start<=next){i.status='available';decision=true;this.message='Local containment request available. Respond or dispatch specialists.';this.revision++;}if(['available','traveling'].includes(i.status)&&i.end<=next){i.status='dispatched';this.message='Specialists handled an unanswered request; no personal reward.';this.revision++;}}
   const week=Math.floor(next/WEEK);
   if(week>0)this.once(`operations-${week}`,()=>{if(!this.ledger.spend(`operations-${week}`,next,500_000,'Weekly operating expenses',false))this.reaction(`operations-${week}`,'board',-5,'Operating expense unpaid');});
   if(interrupt&&decision&&next<target){this.interrupted=true;this.message='Time advance paused at a commitment or new request. Review it, then continue the remaining activity.';break;}
  }
 }
 private meetingResult(a:Appointment,delegated:boolean){this.once(a.id+'-complete',()=>{
  this.reaction(a.id,'board',3,a.title+(delegated?' delivered by your executive':' completed'));
  if(a.public)this.reaction(a.id,'ceo',delegated?1:4,delegated?'Product succeeded with a qualified replacement':'Public promise kept');
  if(delegated)this.reaction(a.id,'ego',-2,'Shared authority and credit');
  if(a.title.startsWith('Strategy')&&!this.settled.includes(`w${this.clock.week}-budget`)){this.ledger.budget=2_000_000;this.settled.push(`w${this.clock.week}-budget`);}
 });}
 preview(kind:ActivityKind,context:LifeContext,appointment?:string){
  if(kind==='scan'){if(context.ceo||!context.grounded||!context.survey)throw new Error('Land on the marked North Beach roof in your suit.');if(!this.settled.includes(mondayIds.survey)||this.settled.includes(mondayIds.scan)||this.settled.includes(mondayIds.decline))throw new Error('Accept the inspection first; each report is recorded once.');}
  else if(!context.ceo||!context.grounded)throw new Error('Land and remove the suit to use life activities.');
  if(this.activity||this.activeIncident||this.travelingIncident)throw new Error('Complete or cancel the current activity/encounter first.');
  if(kind==='work'&&context.room&&context.room!=='studio')throw new Error('Take the elevator to the research studio for personal study.');
  if(kind==='meal'&&!context.meal)throw new Error('Walk to the dining marker at either base.');
  if(kind==='sleep'&&!context.bed)throw new Error('Walk to the rest marker at home.');
  if((kind==='work'||kind==='meeting'||kind==='prepare')&&!context.office)throw new Error('Walk to an office console.');
  let duration=kind==='meal'?.5*HOUR:kind==='sleep'?8*HOUR:2*HOUR*this.needs.workMultiplier;
  if(kind==='prepare'){duration=nextPreparation(this)-this.clock.seconds;if(!Number.isFinite(duration)||duration<=0||duration>DAY)throw new Error('No preparation checkpoint today. Review the agenda.');}
  if(kind==='scan')duration=5*60;
  if(kind==='meeting'){if(context.anchor==='company'&&context.room!=='boardroom')throw new Error('Take the Foundry elevator to the boardroom, then join the review.');const a=this.agenda.find(a=>a.id===appointment);if(!a||a.status!=='open'||this.clock.seconds<a.start||this.clock.seconds>a.start+15*60)throw new Error('Attendance opens at the start and closes 15 minutes later.');if(!a.remote&&!context.company)throw new Error('This public presentation requires Foundry presence.');duration=a.end-this.clock.seconds;}
  const end=this.clock.seconds+duration;return {kind,end,appointment,conflicts:this.agenda.filter(a=>a.status==='open'&&a.start<end&&a.end>this.clock.seconds).map(a=>a.title)};
 }
 begin(kind:ActivityKind,context:LifeContext,appointment?:string){const a=this.preview(kind,context,appointment);this.activity={kind,end:a.end,live:kind==='meeting'||!!context.room,...(appointment?{appointment}:{})};this.anchor=context.anchor;if(kind==='meeting'&&appointment){for(const choice of ['team','delivery'] as const)if(this.settled.includes(appointment+'-decision-'+choice))this.activity.decision=choice;}if(kind==='meeting'&&appointment)this.agenda.find(a=>a.id===appointment)!.status='attending';this.revision++;if(!this.activity.live)this.continueActivity();else this.message='Activity started. Time runs normally; you can sit or walk around the room.';}
 continueActivity(){if(this.activity?.live)throw new Error('This activity runs in the room while the clock advances.');if(this.activity)this.advanceTo(this.activity.end,true);}
 meetingDecision(choice:'team'|'delivery',context:LifeContext){
  const a=this.activity;if(!a?.live||a.kind!=='meeting'||a.decision||!context.ceo||!context.grounded||!context.office||(context.anchor==='company'&&context.room!=='boardroom'))throw new Error('Join the review in its room before making one decision.');
  a.decision=choice;this.once(a.appointment+'-decision-'+choice,()=>this.reaction(a.appointment+'-decision',choice==='team'?'ego':'board',choice==='team'?-2:1,choice==='team'?'Invited the team to lead the review':'Committed to a focused delivery review'));this.message='Decision recorded. Stay for the review until its scheduled end; you may stand and move around.';this.revision++;
 }
 cancelActivity(){if(this.activity?.appointment){const a=this.agenda.find(a=>a.id===this.activity!.appointment);if(a)a.status='open';}this.activity=null;this.message='Remaining activity canceled; elapsed time stays spent.';this.revision++;}
 appointment(id:string,choice:'delegate'|'decline'|'reschedule',context:LifeContext){
  const a=this.agenda.find(a=>a.id===id);if(!a||a.status!=='open'||a.end<=this.clock.seconds)return;
  if(!context.ceo||!context.grounded)throw new Error('Make this decision on foot in CEO Mode.');
  if(choice==='delegate'){if(this.agenda.some(b=>b.status==='delegated'&&b.start<a.end&&b.end>a.start))throw new Error('Your executive is already booked.');a.status='delegated';}
  if(choice==='decline'){a.status='declined';this.reaction(a.id,'board',-2,'Declined with notice: '+a.title);if(a.public)this.reaction(a.id,'ceo',-3,'Public promise withdrawn');}
  if(choice==='reschedule'){if(a.rescheduled||a.public||this.clock.seconds>=a.start)throw new Error('A later slot is unavailable.');const start=a.start+2*HOUR,end=a.end+2*HOUR;if(this.agenda.some(b=>b!==a&&!['declined','missed'].includes(b.status)&&b.start<end&&b.end>start))throw new Error('That slot conflicts with another appointment.');a.start=start;a.end=end;a.rescheduled=true;}
  this.message=a.title+' · '+choice;this.revision++;
 }
 business(kind:'capacitor'|'fabrication'|'budget'|'contribute'|'repair',context:LifeContext){
  if(!context.ceo||!context.grounded||!context.office)throw new Error('Use a home or company office in CEO Mode.');
  const w=this.clock.week,id=`w${w}-${kind}`;
  if(this.settled.includes(id))throw new Error('Already authorized or settled this week.');
  if(kind==='budget'){this.ledger.budget=2_000_000;this.settled.push(id);}
  else if(kind==='contribute'){if(!this.ledger.contribute(id,this.clock.seconds,1_000_000))throw new Error('Contribution unavailable.');this.settled.push(id);}
  else if(kind==='repair'){if(!this.ledger.spend(id,this.clock.seconds,25_000,'Preventive suit maintenance'))throw new Error('Insufficient cash or lab authority.');this.settled.push(id);}
  else {if(this.projects.some(p=>p.title===projectTypes[kind].title))throw new Error('This prototype is already commissioned.');if(this.projects.filter(p=>!p.done).length>=2)throw new Error('Both project slots are occupied.');const p=project(id,kind);if(this.projects.some(a=>!a.done&&a.lead===p.lead))throw new Error('That lead is already assigned.');if(!this.ledger.spend(id,this.clock.seconds,p.cost,p.title))throw new Error('Insufficient cash or lab authority.');this.projects.push(p);this.settled.push(id);}
  if(kind==='capacitor')this.once(mondayIds.project,()=>{});
  this.message='Business decision recorded in the ledger.';this.revision++;
 }
 credit(shared:boolean){const p=this.projects.find(p=>p.done&&!this.settled.includes(p.id+'-credit'));if(!p)throw new Error('No new completed project to discuss.');this.once(p.id+'-credit',()=>{this.reaction(p.id+'-credit','ego',shared?-4:4,shared?'Credited the team':'Claimed personal credit');this.reaction(p.id+'-credit','ceo',shared?2:1,'Project announcement');});}
 apologize(){const a=this.agenda.find(a=>(a.status==='missed'||a.status==='declined')&&a.public&&!this.settled.includes(a.id+'-apology'));if(!a)throw new Error('No unaddressed public promise to explain.');this.once(a.id+'-apology',()=>{this.reaction(a.id+'-apology','ceo',2,'Explained a broken promise');this.reaction(a.id+'-apology','ego',-3,'Accepted responsibility');});}
 respond(){if(this.activity||this.activeIncident||this.travelingIncident)throw new Error('Finish the current activity first.');const i=this.alert;if(!i)throw new Error('No current request.');i.status='traveling';i.seconds=0;this.message='Travel to containment near the estate before the calendar response deadline. The 150-second encounter starts within 600 m in your suit.';this.revision++;}
 arriveIncident(distance:number,equipped:boolean){const i=this.travelingIncident;if(i&&equipped&&Number.isFinite(distance)&&distance<=600&&this.clock.seconds<i.end){i.status='active';i.seconds=0;this.message='Containment engaged · 150 encounter seconds.';this.revision++;}}
 dispatch(){const i=this.activeIncident??this.travelingIncident??this.alert;if(!i)return;i.status='dispatched';this.message='Qualified specialists handle the incident; no personal reward.';this.revision++;}
 finishIncident(success:boolean,reason=''){const i=this.activeIncident;if(!i)return;i.status=success?'success':'failed';this.once(i.id+'-result',()=>{if(success){if(i.witnessed)this.reaction(i.id,'hero',5,'Witnessed drone containment');this.reaction(i.id,'ego',i.witnessed?2:-2,i.witnessed?'Public rescue':'Anonymous service');}this.message=reason||(success?'Containment complete.':'Containment failed; specialists secured the area.');});}
 recovery(){if(this.activeIncident){const id=this.activeIncident.id;this.finishIncident(false,'Emergency recovery; encounter failed.');this.ledger.spend(id+'-repair',this.clock.seconds,25_000,'Emergency suit repair');}this.cancelActivity();}
 monday(choice:'brief'|'keep-budget'|'survey'|'decline-survey'|'recap',context:LifeContext){
  const id=choice==='brief'?mondayIds.brief:choice==='keep-budget'?mondayIds.project:choice==='survey'?mondayIds.survey:choice==='decline-survey'?mondayIds.decline:mondayIds.recap;
  if(choice==='recap'&&(!context.ceo||!context.grounded||!context.office||this.clock.seconds<17*HOUR))throw new Error('Review your day at an office in CEO mode after 17:00.');
  if(choice==='keep-budget'&&(!context.ceo||!context.office||!context.grounded))throw new Error('Choose the project budget at an office in CEO mode.');
  if(choice==='survey'&&(this.settled.includes(mondayIds.decline)||this.settled.includes(mondayIds.scan)))throw new Error('Inspection already resolved.');
  if(choice==='decline-survey'&&this.settled.includes(mondayIds.scan))throw new Error('Inspection already completed.');
  this.once(id,()=>{});this.message=choice==='brief'?'Today: 09:00 strategy review, a staff project, optional North Beach inspection, and 17:00 containment opportunity. Delegate freely; review results before sleep.':choice==='survey'?'North Beach inspection accepted. Land at the marked roof in your suit; open L to scan for five game minutes.':choice==='recap'?'Day reviewed. Outcomes carry forward. Return home, prepare for bed and sleep.':'Decision recorded. Your day continues.';
 }
 summary(){const weekStart=(this.clock.week-1)*WEEK;return {completed:this.agenda.filter(a=>a.start>=weekStart&&a.status==='completed').length,missed:this.agenda.filter(a=>a.start>=weekStart&&a.status==='missed').length,projects:this.projects.filter(p=>p.done).length,expenses:-this.ledger.entries.filter(e=>e.time>=weekStart).reduce((n,e)=>n+Math.min(0,e.company),0)};}
 snapshot(){return JSON.parse(JSON.stringify({clock:{seconds:this.clock.seconds},needs:this.needs,ledger:this.ledger,reputation:this.reputation,agenda:this.agenda,projects:this.projects,incidents:this.incidents,activity:this.activity,settled:this.settled,generatedWeek:this.generatedWeek,anchor:this.anchor,upgraded:this.upgraded,debugUsed:this.debugUsed})) as SimulationState;}
}
export interface SimulationState {clock:{seconds:number};needs:Needs;ledger:Ledger;reputation:Reputation;agenda:Appointment[];projects:Project[];incidents:Incident[];activity:Activity|null;settled:string[];generatedWeek:number;anchor:'home'|'company';upgraded:boolean;debugUsed:boolean}
