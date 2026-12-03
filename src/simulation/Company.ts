import {HOUR} from './GameClock';
export interface Project {id:string;title:string;lead:'engineering'|'fabricator';remaining:number;done:boolean;cost:number}
export const projectTypes={capacitor:{title:'Capacitor II',lead:'engineering',hours:6,cost:350_000},fabrication:{title:'Rescue sensor prototype',lead:'fabricator',hours:10,cost:150_000}} as const;
export function project(id:string,kind:keyof typeof projectTypes):Project {const t=projectTypes[kind];return {id,title:t.title,lead:t.lead,remaining:t.hours*HOUR,done:false,cost:t.cost};}
