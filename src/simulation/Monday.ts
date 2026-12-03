import {DAY,HOUR} from './GameClock';
import type {Simulation,LifeContext} from './Simulation';

export const mondayIds={brief:'monday-brief',project:'monday-project-decision',survey:'monday-survey-accepted',scan:'monday-survey-complete',decline:'monday-survey-declined',recap:'monday-recap'} as const;
export type DailyTarget='office'|'station'|'survey'|'home'|'meal'|'bed'|'incident';
export interface DailyGuidance {title:string;detail:string;target:DailyTarget}
/** Semantic guidance shared by phone, suit display and navigation. No world coordinates. */
export function mondayGuidance(s:Simulation,c:LifeContext):DailyGuidance {
 const has=(id:string)=>s.settled.includes(id),meeting=s.agenda.find(a=>a.id==='w0-meeting-0');
 if(s.activity){const remaining=Math.ceil((s.activity.end-s.clock.seconds)/60);return {title:`${s.activity.kind} · ${remaining} game minutes left`,detail:s.activity.live?(s.activity.kind==='meeting'&&!s.activity.decision?'L · Choose who leads the review. Stay until it ends.':'Activity in progress. Stay in the room; V at a chair to sit or stand.'):'L · Continue the interrupted activity or cancel its remaining time.',target:'office'};}
 if(s.travelingIncident||s.activeIncident)return {title:s.travelingIncident?'Travel to containment':'Contain the drones',detail:s.travelingIncident?'Reach the marked area before the response window closes. Encounter time starts on arrival.':'150 encounter seconds · LMB pulse / G guided · specialists remain available.',target:'incident'};
 if(s.clock.seconds>=DAY)return {title:'Review today',detail:'Monday outcomes carry forward. Open L for your next commitment, meals and projects.',target:'office'};
 if(!has(mondayIds.brief))return {title:'Read your Monday briefing',detail:'L · Today: strategy review, one staff project and an optional North Beach inspection.',target:'office'};
 if(meeting?.status==='open'&&s.clock.seconds>meeting.start+15*60)return {title:'Strategy attendance window closed',detail:'L · Delegate or decline the review. A missed meeting does not end your day.',target:'office'};
 if(meeting?.status==='open')return {title:c.ceo?'Strategy review · 09:00':'Foundry briefing · remove suit',detail:c.ceo?(c.office?'L · Prepare until the review. At Foundry, use the elevator to reach the boardroom; home permits remote attendance.':'Follow the elevator or office marker. Remote attendance is also available at home.'):'Land on the terrace, walk to the assembly bay and press V.',target:c.ceo?'office':'station'};
 if(!has(mondayIds.project)&&!s.projects.some(p=>p.title==='Capacitor II'))return {title:'Choose a staff project',detail:'L · Company: commission Capacitor II or keep the budget. Both choices continue the day.',target:c.ceo?'office':'station'};
 if(!has(mondayIds.scan)&&!has(mondayIds.decline))return {title:has(mondayIds.survey)?'North Beach roof inspection':'Choose your field outing',detail:has(mondayIds.survey)?'Land on the marked roof in your suit. L · Scan roof. Other survey roofs are exploration only.':'L · Accept the North Beach inspection or leave it to the survey team.',target:has(mondayIds.survey)?'survey':'office'};
 if(s.alert)return {title:'Containment request · your choice',detail:'L · Respond personally or dispatch specialists. There is no penalty for competent delegation.',target:'office'};
 if(!has(mondayIds.recap))return {title:s.upgraded?'Capacitor II delivered':'Review progress at an office',detail:s.upgraded?'Pulse hits now deal 2 damage instead of 1. L · Share credit; day recap opens at 17:00.':'L · Prepare until the next event while staff work. Recap opens at 17:00.',target:c.ceo?'office':'station'};
 return {title:'Return home and rest',detail:c.anchor==='home'?'Eat if needed. Prepare for 23:00 at the office, then use the rest area.':'Your decisions are saved. Fly home, remove the suit, eat and sleep.',target:c.anchor==='home'?(c.ceo?'bed':'station'):'home'};
}
export function dayRecap(s:Simulation){
 const start=Math.floor(s.clock.seconds/DAY)*DAY;
 return {commitments:s.agenda.filter(a=>a.start>=start&&a.start<start+DAY).map(a=>`${a.title}: ${a.status}`),
  survey:s.settled.includes(mondayIds.scan)?'North Beach inspection complete: rooftop relay verified; north approach clear for a field test.':s.settled.includes(mondayIds.decline)?'Survey team assigned. No personal field report.':'North Beach inspection remains optional.',
  project:s.upgraded?'Capacitor II installed · pulse damage 1 → 2':s.projects.length?'Engineering continues on its work calendar.':'Budget retained; base suit remains available.',
  spending:-s.ledger.entries.filter(e=>e.time>=start&&e.time<start+DAY).reduce((n,e)=>n+Math.min(0,e.company),0),
  reactions:s.reputation.history.filter(e=>e.time>=start&&e.time<start+DAY).map(e=>`${e.reason}: ${e.audience} ${e.delta>0?'+':''}${e.delta}`)};
}
export function nextPreparation(s:Simulation):number {
 const now=s.clock.seconds,day=Math.floor(now/DAY)*DAY;
 const candidates=[...s.agenda.filter(a=>['open','delegated'].includes(a.status)).map(a=>a.start),...s.incidents.filter(i=>i.status==='upcoming').map(i=>i.start),day+17*HOUR,day+23*HOUR];
 // Pending engineering delivery is also a useful stopping point. Walk calendar hours, never physics frames.
 for(const p of s.projects.filter(p=>!p.done)){let t=now,remaining=p.remaining;while(remaining>0&&t<now+7*DAY){const end=(Math.floor(t/HOUR)+1)*HOUR;const weekday=Math.floor(t/DAY)%7,hour=t%DAY/HOUR;const work=p.lead==='fabricator'||weekday<5&&hour>=9&&hour<17;const used=work?Math.min(remaining,end-t):0;remaining-=used;t=work&&remaining===0?t+used:end;}if(remaining===0)candidates.push(t);}
 return Math.min(...candidates.filter(t=>t>now+.01));
}
