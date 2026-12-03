export type Audience='ego'|'ceo'|'hero'|'board';
export interface Reaction {id:string;time:number;audience:Audience;delta:number;reason:string}
export class Reputation {
 ego=65;ceo=50;hero=50;board=60;history:Reaction[]=[];
 change(id:string,time:number,audience:Audience,delta:number,reason:string){
  if(this.history.some(e=>e.id===id&&e.audience===audience))return;
  this[audience]=Math.max(0,Math.min(100,this[audience]+delta));this.history.push({id,time,audience,delta,reason});
 }
}
