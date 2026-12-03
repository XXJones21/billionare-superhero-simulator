import { afterAll,beforeAll,expect,it } from 'vitest';
import { Mesh,Scene,Vector3 } from 'three';
import data from '../../public/world/sf-sample/scene.json';
import { createSFWorld,type CityData } from './sfSample';
import { towerPoint,towerSourceId } from './foundryTower';
import { inPolygon } from './geoMath';
import { CollisionWorld } from '../physics/CollisionWorld';
import { PlayerController } from '../player/PlayerController';
import { idleInput } from '../input/InputManager';
const world=createSFWorld(data as unknown as CityData,true),facility=world.facility!,scene=new Scene();world.build(scene);
let physics:CollisionWorld;
beforeAll(async()=>{physics=await CollisionWorld.create(world.boxes,world.spawn,world.meshes);});
afterAll(()=>{physics?.dispose();scene.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});});
it('fits its actual footprint and clears the old top volume',()=>{
 const source=data.buildings.find(b=>b.id===towerSourceId)!;
 for(const x of [-25,25])for(const z of [-16,16]){const p=towerPoint(x,0,z);expect(inPolygon(p.x,p.z,source.rings)).toBe(true);}
 for(const localX of [-18,0,17]) {
  physics.teleport(towerPoint(localX,facility.floorY+.93,0));
  expect(physics.surfaceBelow().supporting).toBe(true);
  expect(physics.surfaceBelow().id).toBe('foundry-floor');
 }
});
it('walks through both actual doorways from office to terrace and back',()=>{
 physics.teleport(facility.office);const player=new PlayerController(physics,world.bounds,world.isWater);
 for(let i=0;i<470;i++)player.step({...idleInput(),forward:1},world.yaw,0,1/60,false);
 expect(player.position.distanceTo(facility.terrace)).toBeLessThan(2);
 expect(player.mode).toBe('GROUNDED');expect(player.recoveryCount).toBe(0);
 for(let i=0;i<470;i++)player.step({...idleInput(),forward:-1},world.yaw,0,1/60,false);
 expect(player.position.distanceTo(facility.office)).toBeLessThan(1);
});
it('blocks walls and ceiling, supports terrace landing and permits takeoff',()=>{
 physics.teleport(facility.office);
 physics.move(towerPoint(-40,0,0).sub(towerPoint(0,0,0)));
 const local= new Vector3().copy(physics.body.translation()).sub(towerPoint(0,0,0)).applyAxisAngle(new Vector3(0,1,0),-facility.yaw);
 expect(local.x).toBeGreaterThan(-24.5);
 physics.teleport(facility.station.position);physics.move(new Vector3(0,20,0));expect(physics.body.translation().y).toBeLessThan(facility.floorY+5);
 physics.teleport(facility.terrace.clone().add(new Vector3(0,8,0)));physics.move(new Vector3(0,-20,0));
 expect(physics.surfaceBelow().supporting).toBe(true);
 physics.move(new Vector3(0,10,0));expect(physics.body.translation().y).toBeGreaterThan(facility.floorY+10);
});
