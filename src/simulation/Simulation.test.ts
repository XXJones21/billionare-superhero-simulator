import {describe,it,expect} from 'vitest';
import {Simulation,type LifeContext} from './Simulation';
import {DAY,HOUR,WEEK} from './GameClock';
import {Needs} from './Needs';
import {decode,encode,SaveGame,SAVE_KEY} from './SaveGame';
const home:LifeContext={ceo:true,grounded:true,office:true,meal:true,bed:true,company:false,anchor:'home'};
const company={...home,company:true,bed:false,anchor:'company',room:'boardroom'} as LifeContext;
const to=(s:Simulation,h:number)=>s.advanceTo(h*HOUR,false);
describe('continuous life and business',()=>{
 it('large time advances match small steps across needs, projects, deadlines and week rollover',()=>{
  const a=new Simulation(),b=new Simulation();for(const s of [a,b]){s.business('capacitor',home);s.business('fabrication',home);s.appointment(s.agenda[0].id,'delegate',home);}
  const end=a.clock.seconds+WEEK;a.advanceTo(end,false);while(b.clock.seconds<end)b.advanceTo(Math.min(end,b.clock.seconds+37),false);
  const x=a.snapshot(),y=b.snapshot();expect(x.agenda).toEqual(y.agenda);expect(x.ledger).toEqual(y.ledger);expect(x.projects).toEqual(y.projects);expect(a.needs.fatigue).toBeCloseTo(b.needs.fatigue,7);expect(a.needs.hunger).toBeCloseTo(b.needs.hunger,7);expect(a.upgraded).toBe(true);expect(a.clock.week).toBe(2);
 });
 it('sleep integrates a hunger threshold, carries needs and never changes physical tuning',()=>{
  const n=new Needs();n.hunger=76;n.fatigue=10;n.advance(HOUR,false,false);expect(n.hunger).toBe(84);expect(n.fatigue).toBeCloseTo(14.5);
  n.advance(8*HOUR,true,false);expect(n.fatigue).toBe(0);expect(n.hunger).toBe(100);n.meal();expect(n.hunger).toBe(15);
  n.fatigue=100;expect(n.workMultiplier).toBe(1.25);
 });
 it('previews consume nothing, interruptions preserve remaining sleep, and completing at deadline counts',()=>{
  const s=new Simulation(),before=s.clock.seconds;s.preview('meal',home);expect(s.clock.seconds).toBe(before);
  s.begin('sleep',home);expect(s.clock.hour).toBe(9);expect(s.interrupted).toBe(true);expect(s.activity?.end).toBe(15*HOUR);
  s.cancelActivity();s.begin('meeting',home,s.agenda[0].id);s.meetingDecision('team',home);s.advanceTo(s.agenda[0].end,false);expect(s.agenda[0].status).toBe('completed');expect(s.reputation.board).toBe(63);
  s.advanceTo(23*HOUR,false);s.begin('sleep',home);expect(s.clock.label).toBe('Week 1 · Tuesday 07:00');
 });
 it('keeps work calendars distinct and delegates with real availability rules',()=>{
  const s=new Simulation();to(s,16.5);s.business('capacitor',home);s.business('fabrication',home);to(s,24+9);
  expect(s.projects[0].remaining/HOUR).toBeCloseTo(5.5);expect(s.projects[1].done).toBe(true);
  const a=s.agenda[1];s.appointment(a.id,'delegate',home);s.agenda[2].start=a.start;s.agenda[2].end=a.end;
  expect(()=>s.appointment(s.agenda[2].id,'delegate',home)).toThrow('already booked');to(s,24+10);expect(a.status).toBe('completed');
 });
 it('reschedules once, checks physical location and preserves public promise consequences',()=>{
  const s=new Simulation(),a=s.agenda[0];s.appointment(a.id,'reschedule',home);expect(a.start).toBe(11*HOUR);expect(()=>s.appointment(a.id,'reschedule',home)).toThrow();
  const demo=s.agenda[3];s.advanceTo(demo.start,false);expect(()=>s.preview('meeting',home,demo.id)).toThrow('Foundry');s.begin('meeting',company,demo.id);s.meetingDecision('team',company);s.advanceTo(demo.end,false);expect(demo.status).toBe('completed');expect(s.reputation.ceo).toBe(54);
 });
 it('separates budget authorization, cash transfers and valuation without duplicate purchases',()=>{
  const s=new Simulation();expect(s.ledger.netWorth).toBe(8_000_000_000);expect(()=>s.business('budget',home)).toThrow();
  s.business('contribute',home);expect(s.ledger.personal).toBe(19_000_000);expect(s.ledger.company).toBe(251_000_000);expect(s.ledger.netWorth).toBe(7_999_000_000);
  s.business('capacitor',home);expect(s.ledger.budget).toBe(1_650_000);expect(()=>s.business('capacitor',home)).toThrow();
  to(s,9);s.begin('meeting',home,s.agenda[0].id);expect(s.ledger.budget).toBe(1_650_000);
  expect(s.ledger.spend('bad',0,NaN,'bad')).toBe(false);expect(s.ledger.spend('overspend',0,2_000_000,'bad')).toBe(false);
 });
 it('resolves witnessed versus anonymous hero events separately and prevents publicity farming',()=>{
  const s=new Simulation();to(s,24+15);s.respond();s.arriveIncident(500,true);s.finishIncident(true);expect(s.reputation.hero).toBe(55);expect(s.reputation.ceo).toBe(50);s.finishIncident(true);expect(s.reputation.hero).toBe(55);
  to(s,5*24+12);s.respond();s.arriveIncident(500,true);s.finishIncident(true);expect(s.reputation.hero).toBe(55);expect(s.reputation.ego).toBe(65);
  s.business('fabrication',home);s.advanceTo(s.clock.seconds+10*HOUR,false);s.credit(true);expect(()=>s.credit(true)).toThrow();
 });
 it('keeps combat seconds physical at debug rates, rejects encounter skips and permits dispatch',()=>{
  const s=new Simulation();to(s,24+15);s.respond();s.arriveIncident(500,true);s.clock.rate=360;s.step(1/60);expect(s.activeIncident!.seconds).toBeCloseTo(1/60);expect(s.clock.seconds).toBeCloseTo((24+15)*HOUR+6);
  expect(()=>s.advanceTo(s.clock.seconds+HOUR,false)).toThrow('encounter');s.dispatch();s.advanceTo(s.clock.seconds+HOUR,false);expect(s.activeIncident).toBeUndefined();
 });
 it('can complete attended and delegated weeks and exposes a repairable overcommitment',()=>{
  for(const delegated of [false,true]){const s=new Simulation();for(const a of s.agenda){if(delegated)s.appointment(a.id,'delegate',home);else{s.advanceTo(a.start,false);s.begin('meeting',company,a.id);s.meetingDecision('team',company);s.advanceTo(a.end,false);}}
   s.advanceTo(6*DAY+22*HOUR,false);expect(s.summary().completed).toBe(5);expect(s.summary().missed).toBe(0);const confidence=s.reputation.board;s.advanceTo(WEEK,false);expect(s.clock.week).toBe(2);expect(s.reputation.board).toBe(confidence);
  }
  const s=new Simulation();to(s,4*24);expect(s.agenda[3].status).toBe('missed');const opinion=s.reputation.ceo;s.apologize();expect(s.reputation.ceo).toBe(opinion+2);expect(()=>s.apologize()).toThrow();
 });
});
describe('safe local persistence',()=>{
 it('round trips decisions and interrupted activities without duplicate outcomes',()=>{
  const s=new Simulation();s.business('capacitor',home);s.begin('sleep',home);const loaded=decode(encode(s));expect(loaded.snapshot()).toEqual(s.snapshot());
  loaded.cancelActivity();loaded.advanceTo(17*HOUR,false);const result=decode(encode(loaded));result.advanceTo(18*HOUR,false);expect(result.reputation.history.filter(r=>r.reason==='Capacitor II delivered')).toHaveLength(1);expect(result.ledger.entries).toHaveLength(1);
 });
 it('rejects invalid, future, duplicate and malformed data, preserving a bad save',()=>{
  expect(()=>decode('{')).toThrow();expect(()=>decode('{"version":2}')).toThrow();const raw=JSON.parse(encode(new Simulation()));raw.state.needs.hunger=-1;expect(()=>decode(JSON.stringify(raw))).toThrow();raw.state.needs.hunger=20;raw.state.agenda.push(raw.state.agenda[0]);expect(()=>decode(JSON.stringify(raw))).toThrow();
  let stored='broken';const store=new SaveGame({getItem:()=>stored,setItem:(_,v)=>{stored=v;},removeItem:()=>{stored='';}});expect(store.load()).toBeNull();expect(store.save(new Simulation())).toBe(false);expect(stored).toBe('broken');expect(store.fresh()).toBe(true);expect(store.save(new Simulation())).toBe(true);expect(JSON.parse(stored).version).toBe(1);
 });
 it('denied storage leaves the current simulation playable',()=>{
  const storage=new SaveGame({getItem:()=>null,setItem:()=>{throw new Error('quota');},removeItem:()=>{throw new Error('denied');}});const s=new Simulation();expect(storage.save(s)).toBe(false);expect(storage.fresh()).toBe(false);s.step(1);expect(s.clock.seconds).toBe(7*HOUR+12);expect(SAVE_KEY).toBe('bss-life-v1');
 });
});
