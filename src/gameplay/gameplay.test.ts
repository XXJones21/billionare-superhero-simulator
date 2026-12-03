import {expect,it} from 'vitest';
import {Vector3} from 'three';
import {DayController,dayTuning} from './DayController';
import {Weapons,sphereHit,weaponTuning} from './Weapons';
import {CollisionWorld} from '../physics/CollisionWorld';
import {createEstate} from '../world/hillsideEstate';
const estate=createEstate([3000,57.221,24500]).facility;
const context={position:estate.office,ceo:true,grounded:true};
it('gates office choices, charges briefing time, awards once, installs one upgrade and repeats',()=>{
 const day=new DayController(estate,estate);day.start(false,{...context,ceo:false});expect(day.phase).toBe('AVAILABLE');day.start(true,context);expect(day.seconds).toBe(45);expect(day.briefed).toBe(true);day.step(40);day.resolve();day.office({...context,grounded:false});expect(day.credits).toBe(0);day.office(context);day.office(context);expect(day.credits).toBe(3);day.upgrade(context);day.upgrade(context);expect(day.credits).toBe(1);expect(day.upgraded).toBe(true);day.next(context);expect(day.phase).toBe('AVAILABLE');expect(day.upgraded).toBe(true);expect(day.seconds).toBe(0);
});
it('time expiry and recovery fail the incident; late board call costs trust once',()=>{
 const day=new DayController(estate,estate);day.start(false,context);day.step(dayTuning.incidentDeadline);expect(day.phase).toBe('FAILED');day.office(context);expect(day.credits).toBe(0);day.next(context);day.start(false,context);day.resolve();day.step(181);day.step(100);expect(day.trust).toBe(2);day.office(context);expect(day.credits).toBe(3);day.next(context);day.start(false,context);day.recovery();expect(day.phase).toBe('FAILED');expect(day.credits).toBe(2);expect(day.trust).toBe(1);
});
it('direct shots miss, hit, obey cooldown, require a suit and double damage with upgrade',()=>{
 const w=new Weapons(new Vector3(0,0,-100),()=>null),from=new Vector3(),aim=new Vector3(0,0,-1);w.begin();w.pulse(from,aim,false);expect(w.shots).toBe(0);w.pulse(from,new Vector3(1,0,0),true);expect(w.hits).toBe(0);w.pulse(from,aim,true);expect(w.shots).toBe(1);w.step(.31,from,aim,true);w.pulse(from,w.targets[0].position.clone().normalize(),true);expect(w.targets[0].health).toBe(2);w.step(.31,from,aim,true);w.pulse(from,w.targets[0].position.clone().normalize(),true,true);expect(w.targets[0].health).toBe(0);
});
it('guided fire needs continuous visible lock, turns toward a moving target and swept collision hits',()=>{
 const w=new Weapons(new Vector3(0,0,-150),()=>null),from=new Vector3();w.begin();w.guided(from,new Vector3(0,0,-1),true);expect(w.projectiles).toHaveLength(0);
 for(let i=0;i<50;i++)w.step(1/60,from,w.targets[0].position.clone().normalize(),true);expect(w.lockProgress).toBe(1);w.guided(from,new Vector3(.05,0,-1).normalize(),true);expect(w.projectiles).toHaveLength(1);
 const before=w.projectiles[0].velocity.clone();w.step(1/60,from,w.targets[0].position.clone().normalize(),true);expect(before.angleTo(w.projectiles[0].velocity)).toBeLessThanOrEqual(weaponTuning.turnRate/60+1e-6);
 for(let i=0;i<150;i++)w.step(1/60,from,w.targets[0].position.clone().normalize(),true);expect(w.targets[0].health).toBe(0);expect(w.hits).toBe(1);
 expect(sphereHit(new Vector3(),new Vector3(0,0,-1),300,{id:9,center:new Vector3(),position:new Vector3(0,0,-2),radius:.1,health:1})).toBeCloseTo(1.9);
});
it('actual world geometry blocks pulses, locks and projectiles before and after origin shifts',async()=>{
 const physics=await CollisionWorld.create([{id:'wall',center:[3000,10,-50],size:[50,40,2],color:0}],new Vector3(3000,10,0));
 try{const from=new Vector3(3000,10,0),dir=new Vector3(0,0,-1),w=new Weapons(new Vector3(3000,10,-100),physics.segmentObstruction);w.begin();w.pulse(from,dir,true);expect(w.targets[0].health).toBe(3);expect(w.traces[0].end.z).toBeCloseTo(-49);for(let i=0;i<60;i++)w.step(1/60,from,dir,true);expect(w.lockId).toBe(null);
 w.projectiles.push({position:from.clone(),velocity:dir.clone().multiplyScalar(100),target:0,life:8});for(let i=0;i<70;i++)w.step(1/60,from,dir,true);expect(w.projectiles).toHaveLength(0);expect(w.targets[0].health).toBe(3);
 physics.rebase(new Vector3(3000,0,0));expect(physics.segmentObstruction(from,from.clone().addScaledVector(dir,100))).toBeCloseTo(49);
 }finally{physics.dispose();}
});
