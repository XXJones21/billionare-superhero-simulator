import {Vector3} from 'three';
import type {Facility,ActivityRoom} from '../world/WorldDefinition';
import type {PlayerController} from '../player/PlayerController';
import type {EquipmentController} from '../player/EquipmentController';
import type {Simulation} from './Simulation';

/** Small authored elevator/room lifecycle, independent of the streamed city. */
export class RoomVisit {
 seated=false;seatVisited=false;lookYaw:number|undefined;
 private trip:{target:Vector3;remaining:number;name:string}|null=null;
 constructor(readonly facility:Facility|undefined,private player:PlayerController,private equipment:EquipmentController,private sim:Simulation){}
 get traveling(){return !!this.trip;}
 get room():ActivityRoom|undefined {
  return this.facility?.rooms?.find(r=>Math.abs(this.player.position.y-r.floorY-.93)<2&&Math.hypot(this.player.position.x-r.center.x,this.player.position.z-r.center.z)<24);
 }
 get atLift(){const lift=this.room?.lift??this.facility?.lift;return !!lift&&lift.distanceTo(this.player.position)<3;}
 get atSeat(){return !!this.room&&this.room.seat.distanceTo(this.player.position)<2.5;}
 get locked(){return this.traveling||this.seated;}
 get label(){return this.trip?'Elevator · '+this.trip.name:this.room?.name??'EXECUTIVE LAB';}
 ride(id:string){
  if(this.trip||!this.atLift||this.equipment.state!=='CEO'||this.player.mode!=='GROUNDED')throw new Error('Walk to the marked elevator in CEO mode.');
  const room=this.facility?.rooms?.find(r=>r.id===id),target=id==='lab'?this.facility?.lift:room?.lift;
  if(!target)throw new Error('Unknown floor.');
  if(this.sim.activity?.live)this.sim.cancelActivity();
  this.seated=false;this.seatVisited=false;this.player.velocity.set(0,0,0);this.trip={target:target.clone(),remaining:2,name:room?.name??'EXECUTIVE LAB'};
 }
 seat(){if(this.traveling||!this.atSeat||this.equipment.state!=='CEO'||this.player.mode!=='GROUNDED')throw new Error('Walk to the marked chair in CEO mode.');this.seated=!this.seated;if(this.seated){this.seatVisited=true;this.player.arrive(this.room!.seat);this.lookYaw=this.facility!.yaw-Math.PI/2;}}
 step(dt:number){
  if(this.trip){this.trip.remaining-=dt;if(this.trip.remaining<=0){this.player.arrive(this.trip.target);this.lookYaw=this.facility!.yaw+Math.PI;this.trip=null;}}
  if(this.sim.activity?.live&&this.sim.anchor==='company'&&!this.room)this.sim.cancelActivity();
 }
 reset(){this.trip=null;this.seated=false;this.seatVisited=false;this.lookYaw=undefined;}
}
