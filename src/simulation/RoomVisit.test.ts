import {expect,it} from 'vitest';
import {createTower} from '../world/foundryTower';
import {CollisionWorld} from '../physics/CollisionWorld';
import {PlayerController} from '../player/PlayerController';
import {EquipmentController} from '../player/EquipmentController';
import {idleInput} from '../input/InputManager';
import {Simulation,type LifeContext} from './Simulation';
import {RoomVisit} from './RoomVisit';
import {decode,encode} from './SaveGame';
const board:LifeContext={ceo:true,grounded:true,office:true,company:true,meal:false,bed:false,anchor:'company',room:'boardroom'};
it('requires the boardroom, advances live, requires a decision and prevents replay rewards',()=>{
 const s=new Simulation();s.advanceTo(9*3600,false);
 expect(()=>s.begin('meeting',{...board,room:undefined},s.agenda[0].id)).toThrow('elevator');
 s.begin('meeting',board,s.agenda[0].id);expect(s.clock.hour).toBe(9);expect(s.agenda[0].status).toBe('attending');
 expect(()=>s.continueActivity()).toThrow('runs in the room');s.step(1);expect(s.clock.seconds).toBe(9*3600+12);
 s.meetingDecision('team',board);const ego=s.reputation.ego;expect(()=>s.meetingDecision('delivery',board)).toThrow();
 const loaded=decode(encode(s));expect(loaded.activity).toBeNull();expect(loaded.agenda[0].status).toBe('open');
 loaded.begin('meeting',board,loaded.agenda[0].id);expect(loaded.activity?.decision).toBe('team');expect(loaded.reputation.ego).toBe(ego);
 loaded.step(300);expect(loaded.agenda[0].status).toBe('completed');expect(loaded.reputation.board).toBe(63);
 const unattended=new Simulation();unattended.advanceTo(9*3600,false);unattended.begin('meeting',board,unattended.agenda[0].id);unattended.step(300);expect(unattended.agenda[0].status).toBe('missed');
});
it('rides between real collision floors, seats and stands without emergency recovery',async()=>{
 const tower=createTower(175.708),physics=await CollisionWorld.create(tower.boxes,tower.facility.office,tower.meshes);
 try{
  const player=new PlayerController(physics),equipment=new EquipmentController(),s=new Simulation(),visit=new RoomVisit(tower.facility,player,equipment,s);
  expect(()=>visit.ride('boardroom')).toThrow('elevator');player.arrive(tower.facility.lift!);visit.ride('boardroom');visit.step(1);expect(visit.traveling).toBe(true);visit.step(1);
  expect(visit.room?.id).toBe('boardroom');expect(physics.surfaceBelow().supporting).toBe(true);
  player.arrive(visit.room!.seat);visit.seat();expect(visit.seated).toBe(true);visit.seat();expect(visit.seated).toBe(false);
  const start=player.position.clone();for(let i=0;i<60;i++)player.step({...idleInput(),right:1},tower.facility.yaw-Math.PI/2,0,1/60,false);expect(player.position.distanceTo(start)).toBeGreaterThan(2);expect(player.mode).toBe('GROUNDED');
  player.arrive(visit.room!.lift);visit.ride('lounge');visit.step(2);expect(visit.room?.id).toBe('lounge');expect(physics.surfaceBelow().supporting).toBe(true);
  visit.ride('lab');visit.step(2);expect(visit.room).toBeUndefined();expect(player.recoveryCount).toBe(0);
 }finally{physics.dispose();}
});
