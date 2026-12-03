import { describe,expect,it } from 'vitest';
import { Vector3 } from 'three';
import { EquipmentController } from './EquipmentController';
import { idleInput } from '../input/InputManager';
import { CollisionWorld } from '../physics/CollisionWorld';
import { PlayerController } from './PlayerController';
const context=()=>({position:new Vector3(0,.93,0),grounded:true,station:{position:new Vector3(0,.93,0),radius:1.8}});
const advance=(equipment:EquipmentController,seconds:number,c=context())=>{for(let i=0;i<seconds*60;i++)equipment.step(idleInput(),c,1/60);};
describe('equipment station and capabilities',()=>{
 it('grants only on completion, retains Hero on landing, and removes atomically',()=>{
  const e=new EquipmentController();e.step({...idleInput(),interact:true},context(),1/60);
  advance(e,3);expect(e.state).toBe('EQUIPPING');expect(e.equipped).toBe(false);expect(e.canFly).toBe(false);
  advance(e,.3);expect(e.state).toBe('HERO');advance(e,1,{...context(),grounded:false});advance(e,1);expect(e.state).toBe('HERO');
  e.step({...idleInput(),interact:true},context(),1/60);expect(e.equipped).toBe(true);expect(e.canFly).toBe(false);
  advance(e,2.2);expect(e.state).toBe('UNEQUIPPING');advance(e,.3);expect(e.state).toBe('CEO');expect(e.completedCycles).toBe(1);
 });
 it.each([false,true])('cancels leaving/jumping/explicit input back to the previous stable equipment (%s)',equipped=>{
  for(const reason of ['leave','jump','cancel','air']) {
   const e=new EquipmentController(equipped),c=context();e.step({...idleInput(),interact:true},c,1/60);advance(e,1,c);
   if(reason==='leave')c.position.x=1;
   if(reason==='air')c.grounded=false;
   e.step({...idleInput(),jump:reason==='jump',cancel:reason==='cancel'},c,1/60);
   expect(e.state).toBe(equipped?'HERO':'CEO');expect(e.progress).toBe(0);
  }
 });
 it('ignores repeated activation and prevents remote or midair unequip',()=>{
  const e=new EquipmentController(true);
  e.step({...idleInput(),interact:true},{...context(),grounded:false},1/60);expect(e.state).toBe('HERO');
  e.step({...idleInput(),interact:true},{...context(),position:new Vector3(10,.93,0)},1/60);expect(e.state).toBe('HERO');
  e.step({...idleInput(),interact:true},context(),1/60);
  for(let i=0;i<30;i++)e.step({...idleInput(),interact:true},context(),1/60);
  expect(e.state).toBe('UNEQUIPPING');expect(e.progress).toBeGreaterThan(.2);
 });
 it('restarts as a complete civilian state even halfway through a sequence',()=>{
  const e=new EquipmentController();e.step({...idleInput(),interact:true},context(),1/60);advance(e,1);e.reset();
  expect(e.state).toBe('CEO');expect(e.progress).toBe(0);expect(e.canFly).toBe(false);
 });
 it('enforces CEO flight denial in actual movement, while preserving jumps and hero takeoff',async()=>{
  const physics=await CollisionWorld.create([{id:'floor',center:[0,-1,0],size:[20,2,20],color:0}],new Vector3(0,.93,0));
  try {
   const p=new PlayerController(physics);
   for(let i=0;i<30;i++)p.step({...idleInput(),toggleFlight:true,vertical:1},0,0,1/60,false);
   expect(p.mode).toBe('GROUNDED');expect(p.position.y).toBeLessThan(1);
   p.step({...idleInput(),jump:true},0,0,1/60,false);expect(p.mode).toBe('FALLING');expect(p.velocity.y).toBeGreaterThan(0);
   p.step({...idleInput(),toggleFlight:true},0,0,1/60,true);expect(p.mode).toBe('AIRBORNE');
  }finally{physics.dispose();}
 });
});
