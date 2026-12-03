import {describe,it,expect} from 'vitest';
import {Simulation,type LifeContext} from './Simulation';
import {HOUR,DAY} from './GameClock';
import {mondayIds,mondayGuidance,dayRecap} from './Monday';
import {decode,encode} from './SaveGame';
const office:LifeContext={ceo:true,grounded:true,office:true,meal:true,bed:true,company:true,anchor:'company'};
const roof:LifeContext={...office,ceo:false,office:false,meal:false,bed:false,survey:true};
describe('one understandable Monday',()=>{
 it('turns a 07:40 arrival into a previewed preparation, meeting, project and persistent field report',()=>{
  let s=new Simulation();s.advanceTo((7+40/60)*HOUR,false);s.monday('brief',office);
  expect(mondayGuidance(s,{...office,ceo:false}).target).toBe('station');
  const time=s.clock.seconds,preview=s.preview('prepare',office);expect(preview.end).toBe(9*HOUR);expect(s.clock.seconds).toBe(time);
  s.begin('prepare',office);expect(s.clock.hour).toBe(9);expect(s.agenda[0].status).toBe('open');
  s.begin('meeting',{...office,room:'boardroom'},s.agenda[0].id);s.meetingDecision('team',{...office,room:'boardroom'});s.advanceTo(s.agenda[0].end,false);s.business('capacitor',office);s.monday('survey',office);
  expect(()=>s.preview('scan',{...roof,survey:false})).toThrow('marked North Beach');expect(()=>s.preview('scan',{...roof,grounded:false})).toThrow();
  s.begin('scan',roof);expect(s.clock.seconds).toBe(10*HOUR+300);s=decode(encode(s));
  expect(()=>s.begin('scan',roof)).toThrow('once');expect(dayRecap(s).survey).toContain('verified');
  s.begin('prepare',office);expect(s.clock.hour).toBe(16);expect(s.upgraded).toBe(true);expect(s.ledger.entries).toHaveLength(1);
  s.begin('prepare',office);expect(s.clock.hour).toBe(17);s.dispatch();s.monday('recap',office);s.begin('prepare',office);expect(s.clock.hour).toBe(23);
  s.begin('sleep',office);expect(s.clock.seconds).toBe(DAY+7*HOUR);expect(s.debugUsed).toBe(false);expect(decode(encode(s)).upgraded).toBe(true);
 });
 it('supports delegation, declining both optional outings and a missed review without dead ends',()=>{
  for(const delegate of [true,false]){const s=new Simulation();s.monday('brief',office);if(delegate)s.appointment(s.agenda[0].id,'delegate',office);
   s.advanceTo(10*HOUR,false);s.monday('keep-budget',office);s.monday('decline-survey',office);s.advanceTo(17*HOUR,false);s.dispatch();s.monday('recap',office);
   expect(mondayGuidance(s,office).target).toBe('home');expect(s.ledger.entries).toHaveLength(0);expect(s.agenda[0].status).toBe(delegate?'completed':'missed');
  }
 });
 it('gives distant responders travel time, latches encounter entry and settles late arrival without reward',()=>{
  const s=new Simulation();s.advanceTo(17*HOUR,false);s.respond();s.step(120);expect(s.travelingIncident?.seconds).toBe(0);
  s.arriveIncident(25000,true);s.arriveIncident(500,false);expect(s.activeIncident).toBeUndefined();
  const loaded=decode(encode(s));loaded.arriveIncident(500,true);for(let n=0;n<180;n++)loaded.step(1/60);loaded.arriveIncident(500,true);expect(loaded.activeIncident?.seconds).toBeCloseTo(3);
  loaded.finishIncident(true);loaded.finishIncident(true);expect(loaded.reputation.hero).toBe(55);
  s.advanceTo(19*HOUR,false);s.arriveIncident(500,true);expect(s.activeIncident).toBeUndefined();expect(s.reputation.hero).toBe(50);
 });
 it('preserves a preparation interruption and prevents a remote or premature debrief',()=>{
  const s=new Simulation();expect(()=>s.preview('prepare',{...office,office:false})).toThrow('office');expect(()=>s.monday('recap',office)).toThrow('17:00');
  s.monday('survey',office);s.advanceTo(9*HOUR-100,false);s.begin('scan',roof);expect(s.interrupted).toBe(true);expect(s.settled).not.toContain(mondayIds.scan);
  s.cancelActivity();expect(s.settled).not.toContain(mondayIds.scan);s.begin('scan',roof);expect(s.settled.filter(id=>id===mondayIds.scan)).toHaveLength(1);
 });
 it('adds the new opportunity to an early older save without restarting a later saved week',()=>{
  const s=new Simulation();s.business('capacitor',office);const old=JSON.parse(encode(s));old.state.incidents=old.state.incidents.filter((i:{id:string})=>i.id!=='w0-incident-0');
  const loaded=decode(JSON.stringify(old));expect(loaded.incidents.filter(i=>i.id==='w0-incident-0')).toHaveLength(1);expect(loaded.ledger.entries).toHaveLength(1);expect(loaded.projects).toHaveLength(1);
  old.state.clock.seconds=DAY+7*HOUR;const later=decode(JSON.stringify(old));expect(later.clock.seconds).toBe(DAY+7*HOUR);expect(later.incidents.some(i=>i.id==='w0-incident-0')).toBe(false);expect(mondayGuidance(later,office).title).toBe('Review today');
 });
});
