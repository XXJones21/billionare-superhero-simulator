import {HOUR} from './GameClock';
export class Needs {
 fatigue=10; hunger=20;
 advance(seconds:number,sleeping:boolean,strenuous:boolean) {
  const hours=seconds/HOUR,rate=sleeping?3:8;
  const hungryHours=sleeping?0:Math.max(0,hours-Math.max(0,80-this.hunger)/rate);
  this.fatigue=Math.max(0,Math.min(100,this.fatigue+(sleeping?-10:4+(strenuous?2:0))*hours+hungryHours));
  this.hunger=Math.min(100,this.hunger+rate*hours);
 }
 meal(){this.hunger=15;}
 get workMultiplier(){return 1+Math.max(0,this.fatigue-60)/40*.25;}
}
