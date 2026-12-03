import {Simulation,type SimulationState} from './Simulation';
import {WEEK} from './GameClock';
export const SAVE_KEY='bss-life-v1';
export interface StorageLike {getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void}
const finite=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown):v is string=>typeof v==='string'&&v.length<=300;
const array=(v:unknown):v is unknown[]=>Array.isArray(v)&&v.length<=20000;
const choice=(v:unknown,values:string[])=>typeof v==='string'&&values.includes(v);
function validate(raw:unknown):raw is SimulationState {
 if(!object(raw))return false;const s=raw;
 if(!object(s.clock)||!finite(s.clock.seconds,0,520*WEEK)||!object(s.needs)||!finite(s.needs.fatigue,0,100)||!finite(s.needs.hunger,0,100))return false;
 if(!object(s.ledger)||!['personal','company','budget','stake','assets','liabilities'].every(k=>finite((s.ledger as Record<string,unknown>)[k])))return false;
 if(!array(s.ledger.entries)||!s.ledger.entries.every(e=>object(e)&&text(e.id)&&text(e.reason)&&finite(e.time)&&finite(e.personal,-Number.MAX_SAFE_INTEGER)&&finite(e.company,-Number.MAX_SAFE_INTEGER)))return false;
 if(!object(s.reputation)||!['ego','ceo','hero','board'].every(k=>finite((s.reputation as Record<string,unknown>)[k],0,100)))return false;
 if(!array(s.reputation.history)||!s.reputation.history.every(e=>object(e)&&text(e.id)&&text(e.reason)&&finite(e.time)&&finite(e.delta,-100,100)&&choice(e.audience,['ego','ceo','hero','board'])))return false;
 if(!array(s.agenda)||!s.agenda.every(a=>object(a)&&text(a.id)&&text(a.title)&&finite(a.start)&&finite(a.end)&&a.end>a.start&&typeof a.remote==='boolean'&&typeof a.public==='boolean'&&typeof a.rescheduled==='boolean'&&choice(a.status,['open','attending','delegated','completed','missed','declined'])))return false;
 if(!array(s.projects)||!s.projects.every(p=>object(p)&&text(p.id)&&choice(p.title,['Capacitor II','Rescue sensor prototype'])&&choice(p.lead,['engineering','fabricator'])&&finite(p.remaining)&&finite(p.cost)&&typeof p.done==='boolean'))return false;
 if(!array(s.incidents)||!s.incidents.every(i=>object(i)&&text(i.id)&&finite(i.start)&&finite(i.end)&&i.end>i.start&&finite(i.seconds)&&typeof i.witnessed==='boolean'&&choice(i.status,['upcoming','available','traveling','active','success','failed','dispatched'])))return false;
 if(s.activity!==null&&(!object(s.activity)||!choice(s.activity.kind,['meal','sleep','work','meeting','prepare','scan'])||!finite(s.activity.end,s.clock.seconds)||s.activity.end>s.clock.seconds+WEEK||(s.activity.appointment!==undefined&&!text(s.activity.appointment))||(s.activity.live!==undefined&&typeof s.activity.live!=='boolean')||(s.activity.decision!==undefined&&!choice(s.activity.decision,['team','delivery']))))return false;
 if(!array(s.settled)||!s.settled.every(text)||!Number.isInteger(s.generatedWeek)||s.generatedWeek!==Math.floor(s.clock.seconds/WEEK)||!choice(s.anchor,['home','company'])||typeof s.upgraded!=='boolean'||typeof s.debugUsed!=='boolean')return false;
 for(const values of [s.agenda,s.projects,s.incidents,s.ledger.entries]){const ids=values.map(v=>(v as Record<string,unknown>).id);if(new Set(ids).size!==ids.length)return false;}
 if(new Set(s.settled).size!==s.settled.length)return false;
 const active=s.incidents.filter(i=>(i as Record<string,unknown>).status==='active'||(i as Record<string,unknown>).status==='traveling');if(active.length>1)return false;
 const attending=s.agenda.filter(a=>(a as Record<string,unknown>).status==='attending');
 if(attending.length>1||attending.some(a=>!object(s.activity)||s.activity.appointment!==(a as Record<string,unknown>).id))return false;
 return true;
}
export function encode(sim:Simulation){return JSON.stringify({version:1,state:sim.snapshot()});}
export function decode(raw:string):Simulation {
 if(raw.length>2_000_000)throw new Error('Save exceeds supported size.');const value:unknown=JSON.parse(raw);
 if(!object(value)||value.version!==1||!validate(value.state))throw new Error('Unsupported or invalid save. Existing data preserved.');
 const s=value.state,sim=new Simulation();sim.clock.seconds=s.clock.seconds;sim.needs.fatigue=s.needs.fatigue;sim.needs.hunger=s.needs.hunger;
 for(const k of ['personal','company','budget','stake','assets','liabilities','entries'] as const)Object.assign(sim.ledger,{[k]:s.ledger[k]});
 for(const k of ['ego','ceo','hero','board','history'] as const)Object.assign(sim.reputation,{[k]:s.reputation[k]});
 for(const k of ['agenda','projects','incidents','activity','settled','generatedWeek','anchor','upgraded','debugUsed'] as const)Object.assign(sim,{[k]:s[k]});
 // Older v1 saves keep every decision; offer the new Monday request only if it is still in the future.
 if(sim.clock.seconds<17*3600&&!sim.incidents.some(i=>i.id==='w0-incident-0'))sim.incidents.push({id:'w0-incident-0',start:17*3600,end:19*3600,status:'upcoming',seconds:0,witnessed:true});
 if(sim.activity?.live){sim.cancelActivity();sim.message='Returned to a safe office. The room activity was interrupted; rejoin within its attendance window or delegate.';}
 return sim;
}
export class SaveGame {
 message='Session only until the first safe save.';blocked=false;
 constructor(private storage:StorageLike){}
 load(){try{const raw=this.storage.getItem(SAVE_KEY);if(!raw)return null;const sim=decode(raw);this.message='Resumed calendar and decisions at a safe office in CEO Mode. No offline time passed.';return sim;}catch{this.blocked=true;this.message='Saved progress could not be read. Existing data preserved. Use New Week to explicitly replace it.';return null;}}
 save(sim:Simulation){if(this.blocked)return false;try{this.storage.setItem(SAVE_KEY,encode(sim));this.message='Progress saved locally · reload returns to a safe office.';return true;}catch{this.message='Storage unavailable or full. Play continues in this session; progress is not saved.';return false;}}
 fresh(){try{this.storage.removeItem(SAVE_KEY);this.blocked=false;return true;}catch{this.message='Storage could not be cleared. Existing progress was preserved.';return false;}}
}
