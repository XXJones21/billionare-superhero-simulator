import {RoomVisit} from './RoomVisit';
import {Vector3,type PerspectiveCamera} from 'three';
import type {PlayerController} from '../player/PlayerController';
import type {EquipmentController} from '../player/EquipmentController';
import type {Weapons} from '../gameplay/Weapons';
import type {FlightInput} from '../input/InputManager';
import {nearestFacility,type WorldDefinition} from '../world/WorldDefinition';
import {Simulation,type LifeContext} from './Simulation';
import {mondayGuidance,mondayIds} from './Monday';
import {SaveGame} from './SaveGame';
import {LifePanel} from '../ui/LifePanel';
import {projectDirection} from '../ui/hudMath';
export class LifeRuntime {
 readonly rooms:RoomVisit;private eventCard=document.createElement('aside');private needs=document.createElement('aside');private eventKey='';private transit=document.createElement('div');
 panel:LifePanel;private encounterId='';private savedRevision=-1;private saveSeconds=0;private combat=document.createElement('div');private guidance=document.createElement('aside');
 constructor(root:HTMLElement,readonly sim:Simulation,readonly saves:SaveGame,private player:PlayerController,private equipment:EquipmentController,private world:WorldDefinition,private weapons:Weapons,capture:(open:boolean)=>void){
  if(sim.activeIncident)sim.finishIncident(false,'Resumed at a safe office; the interrupted encounter was secured by specialists.');
  this.rooms=new RoomVisit(world.facilities?.find(f=>f.id==='foundry-tower'),player,equipment,sim);
  this.eventCard.id='daily-event';this.eventCard.setAttribute('aria-live','polite');this.eventCard.addEventListener('click',()=>this.panel.open());root.append(this.eventCard);
  this.needs.id='needs-strip';root.append(this.needs);this.transit.id='elevator-transit';this.transit.hidden=true;root.append(this.transit);
  this.panel=new LifePanel(root,sim,saves,()=>this.context(),capture,()=>!!world.streaming?.holding,()=>{if(saves.fresh())location.assign(location.pathname+'?world=bay');},this.rooms);
  this.combat.className='life-combat';this.combat.id='life-responsibility';root.append(this.combat);this.guidance.id='daily-guidance';root.append(this.guidance);
 }
 context():LifeContext {const f=nearestFacility(this.world,this.player.position),near=(p:Vector3|undefined)=>!!p&&p.distanceTo(this.player.position)<3.6;
  const room=this.rooms.room;const survey=this.world.destinations?.find(d=>d.id==='north-beach');
  return {room:room?.id,survey:!!survey&&new Vector3(...survey.position).distanceTo(this.player.position)<8,companyMeters:this.world.facilities?.find(f=>f.id==='foundry-tower')?.office.distanceTo(this.player.position),ceo:this.equipment.state==='CEO',grounded:this.player.mode==='GROUNDED',office:near(f?.office)||!!room,meal:near(f?.activities?.meal)||room?.id==='lounge',bed:near(f?.activities?.bed),company:f?.id==='foundry-tower'&&(near(f.office)||!!room),anchor:f?.id==='foundry-tower'?'company':'home'};}
 step(dt:number,input:FlightInput,yaw:number,pitch:number){
  this.rooms.step(dt);
  if(input.interact&&this.equipment.state==='CEO'){if(this.rooms.atSeat)this.rooms.seat();else if(this.rooms.atLift)this.panel.open();}
  if(input.cancel&&this.rooms.seated)this.rooms.seat();
  const c=this.context();if(this.sim.activity?.live&&this.sim.anchor==='home'&&!c.office)this.sim.cancelActivity();if(c.ceo&&c.grounded&&c.office)this.sim.anchor=c.anchor;
  this.sim.step(dt,this.player.boosted);
  this.sim.arriveIncident(this.player.position.distanceTo(this.weapons.center),this.equipment.canFly);
  const incident=this.sim.activeIncident;
  if(incident){if(this.encounterId!==incident.id){this.encounterId=incident.id;this.weapons.begin();}
   const from=this.player.position.clone().add(new Vector3(0,.8,0)),direction=new Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
   this.weapons.step(dt,from,direction,this.equipment.canFly);
   if(this.equipment.canFly&&input.fire)this.weapons.pulse(from,direction,true,this.sim.upgraded);
   if(this.equipment.canFly&&input.guided)this.weapons.guided(from,direction,true);
   if(this.weapons.remaining===0)this.sim.finishIncident(true);
  }else{this.weapons.clear();this.encounterId='';}
  this.saveSeconds+=dt;if(this.sim.revision!==this.savedRevision||this.saveSeconds>=30){this.saves.save(this.sim);this.savedRevision=this.sim.revision;this.saveSeconds=0;}
 }
 render(paused:boolean,loading:boolean,camera:PerspectiveCamera){
  document.body.classList.toggle('activity-room',!!this.rooms.room);this.panel.update(paused,loading);this.transit.hidden=!this.rooms.traveling;this.transit.textContent=this.rooms.label;const c=this.context(),g=mondayGuidance(this.sim,c),next=this.sim.agenda.find(a=>['open','delegated'].includes(a.status)&&a.end>this.sim.clock.seconds);
  const due=this.sim.agenda.find(a=>a.status==='open'&&a.start<=this.sim.clock.seconds&&a.end>this.sim.clock.seconds);
  const eventKey=due?due.id+String(this.sim.clock.seconds>due.start+900):'';const eventChanged=eventKey!==this.eventKey;if(eventChanged){this.eventKey=eventKey;if(!this.panel.panel.hidden)this.panel.render();}
  this.eventCard.hidden=paused||!due||!this.panel.panel.hidden;
  if(eventChanged)this.eventCard.innerHTML=due?`<small>CALENDAR / NOW</small><h2>${due.title}</h2><p>${this.sim.clock.seconds<=due.start+900?'Join within 15 minutes: take the Foundry lift to the boardroom, or join from your home office. Decide who leads the review.':'Attendance window closed. Delegate or decline before the review ends.'}</p><button>Review choices · L</button>`:'';
  this.needs.hidden=paused;this.needs.dataset.mode=c.ceo?'phone':'suit';this.needs.innerHTML=`<span>HUNGER <b>${Math.round(this.sim.needs.hunger)}</b><meter min=0 max=100 value=${this.sim.needs.hunger}></meter></span><span>FATIGUE <b>${Math.round(this.sim.needs.fatigue)}</b><meter min=0 max=100 value=${this.sim.needs.fatigue}></meter></span>`;
  this.guidance.hidden=paused;this.guidance.textContent=this.rooms.traveling?this.rooms.label:this.rooms.seated?'Seated · V or B to stand · L for activity choices':this.rooms.atLift?'ELEVATOR · V to choose a floor':this.rooms.atSeat?'CHAIR · V to sit / stand · L for activity choices':`${g.title} · ${g.detail}${next?'  |  Next: '+next.title+' '+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][Math.floor(next.start/86400)%7]+' '+new Date(next.start*1000).toISOString().slice(11,16):''}  |  ${c.room?'L · Room activities':c.survey?(this.sim.settled.includes(mondayIds.scan)?'Inspection recorded · return to an office':'L · Roof inspection'):c.ceo&&c.meal?'L · Meal (30 min)':c.ceo&&c.bed?'L · Sleep (8 hours)':c.ceo&&c.office?'L · Office / prepare':c.ceo?'L · Phone':'L · Suit interface'}`;
  const i=this.sim.activeIncident??this.sim.travelingIncident??this.sim.alert;
  this.combat.hidden=!i||paused;
  this.combat.textContent=i?i.status==='active'?`CONTAINMENT · ${Math.ceil(Math.max(0,150-i.seconds))} encounter seconds · ${this.weapons.remaining} drones · ${this.weapons.lockProgress>=1?'LOCK READY':'Aim / hold for lock'} · LMB pulse / G guided · L agenda`:i.status==='traveling'?'CONTAINMENT · Travel to the marker · encounter starts within 600 m · L to dispatch':'Containment request available · L to respond or dispatch specialists':'';
  const lock=document.querySelector<HTMLElement>('#target-lock')!,target=this.weapons.target;
  lock.hidden=!this.sim.activeIncident||!target||!this.equipment.canFly;
  if(target&&this.sim.activeIncident){const p=projectDirection(target.position.clone().sub(this.player.physics.origin).sub(camera.position),camera);lock.hidden=!p.front||Math.abs(p.x)>.95||Math.abs(p.y)>.9;lock.style.left=`${(p.x+1)*50}%`;lock.style.top=`${(p.y+1)*50}%`;lock.dataset.ready=String(this.weapons.lockProgress>=1);lock.textContent=`DRONE ${target.id+1} / ${target.health}/3`;}
 }
 destination(){
  const c=this.context(),g=mondayGuidance(this.sim,c),home=this.world.facilities?.find(f=>f.id==='hillside-estate'),company=this.world.facilities?.find(f=>f.id==='foundry-tower'),nearest=nearestFacility(this.world,this.player.position);
  if(this.rooms.room)return {name:!this.rooms.seatVisited?'CHAIR · V to sit / L for activities':'ELEVATOR · V for floors',position:!this.rooms.seatVisited?this.rooms.room.seat:this.rooms.room.lift};
  if(c.ceo&&company?.lift&&this.player.position.distanceTo(company.office)<50&&this.sim.agenda.some(a=>a.status==='open'&&a.start<=this.sim.clock.seconds+1800&&a.end>this.sim.clock.seconds))return {name:'ELEVATOR · V / boardroom',position:company.lift};
  if(g.target==='incident')return {name:'CONTAINMENT · arrive within 600 m',position:this.weapons.center};
  if(g.target==='survey'){const d=this.world.destinations?.find(d=>d.id==='north-beach');if(d)return {name:'NORTH BEACH INSPECTION · land / L to scan',position:new Vector3(...d.position)};}
  if(g.target==='home'&&home)return {name:'HOME · return and rest',position:home.terrace};
  if(g.target==='bed'&&home)return {name:'HOME · rest area',position:home.activities?.bed??home.office};
  const meetingOpen=this.sim.agenda.some(a=>a.id==='w0-meeting-0'&&a.status==='open');const f=this.sim.settled.includes(mondayIds.recap)?home:meetingOpen?company:nearest;if(!f)return null;
  if(this.player.position.distanceTo(f.terrace)>200){if(c.ceo&&nearest)return {name:'ASSEMBLY BAY · V to suit up / remote office also available',position:nearest.station.position};return {name:f.id==='hillside-estate'?'HOME · land for your debrief':'FOUNDRY · land for your workday',position:f.terrace};}
  return {name:c.ceo?'OFFICE · L for today':'ASSEMBLY BAY · V to remove suit',position:c.ceo?f.office:f.station.position};
 }
 recovery(){this.rooms.reset();this.sim.recovery();this.weapons.clear();this.saves.save(this.sim);}
 dispose(){this.panel.dispose();this.combat.remove();this.guidance.remove();this.eventCard.remove();this.needs.remove();this.transit.remove();}
}
