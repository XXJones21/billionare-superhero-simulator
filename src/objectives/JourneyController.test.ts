import {expect,it} from 'vitest';
import {Vector3} from 'three';
import {JourneyController} from './JourneyController';
import type {Facility} from '../world/WorldDefinition';
const f=(x:number):Facility=>({id:String(x),floorY:10,yaw:0,office:new Vector3(x-20,11,0),terrace:new Vector3(x,11,0),station:{id:'bay',position:new Vector3(x-10,11,0),radius:2}});
it('requires ordered safe touchdowns and suit removal; preserves real travel distance',()=>{
 const home=f(25000),company=f(0),j=new JourneyController(home,company);
 j.step(home.terrace,'AIRBORNE',null,'CEO',1);expect(j.phase).toBe('PREPARE');
 j.step(home.terrace,'AIRBORNE',null,'HERO',1);expect(j.phase).toBe('TO_COMPANY');
 j.step(company.terrace,'GROUNDED','hard','HERO',1);expect(j.phase).toBe('TO_COMPANY');
 j.step(company.terrace.clone().add(new Vector3(0,30,0)),'GROUNDED','safe','HERO',1);expect(j.phase).toBe('TO_COMPANY');
 j.step(company.terrace,'GROUNDED','safe','HERO',1);expect(j.phase).toBe('RETURN_HOME');
 j.step(home.terrace,'GROUNDED','safe','HERO',1);expect(j.phase).toBe('SECURE_SUIT');
 j.step(home.station.position,'GROUNDED','safe','CEO',1);expect(j.phase).toBe('COMPLETE');expect(j.distance).toBeGreaterThanOrEqual(50000);expect(j.completed).toBe(1);
 j.reset();expect(j.phase).toBe('PREPARE');expect(j.seconds).toBe(0);expect(j.distance).toBe(0);
});
