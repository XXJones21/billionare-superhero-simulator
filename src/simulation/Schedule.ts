import {DAY,HOUR,WEEK} from './GameClock';
export type AppointmentStatus='open'|'attending'|'delegated'|'completed'|'missed'|'declined';
export interface Appointment {id:string;title:string;start:number;end:number;remote:boolean;status:AppointmentStatus;rescheduled:boolean;public:boolean}
export const themes=['Strategy and weekly budget','Engineering bottleneck','People and retention','Public product demonstration','Board and finance review','Personal agency','Recovery and next-week planning'];
export function appointments(week:number):Appointment[] {
 return themes.slice(0,5).map((title,day)=>{const start=week*WEEK+day*DAY+(day===3?17:9)*HOUR;
 return {id:`w${week}-meeting-${day}`,title,start,end:start+HOUR,remote:day!==3,status:'open',rescheduled:false,public:day===3};});
}
export function working(seconds:number){const day=Math.floor(seconds/DAY)%7,hour=seconds%DAY/HOUR;return day<5&&hour>=9&&hour<17;}
