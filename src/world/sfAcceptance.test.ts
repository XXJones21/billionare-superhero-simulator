import { afterAll, beforeAll, expect, it } from 'vitest';
import { Mesh, Scene, Vector3 } from 'three';
import source from '../../public/world/sf-sample/scene.json';
import { createSFWorld, type CityData } from './sfSample';
import { terrainHeight } from './geoMath';
import { roadGeometry } from './roadGeometry';
import { CollisionWorld } from '../physics/CollisionWorld';
import { PlayerController } from '../player/PlayerController';
import { idleInput } from '../input/InputManager';
import { bodyHeight, tuning } from '../config/tuning';

const data=source as unknown as CityData;
const world=createSFWorld(data),scene=new Scene();world.build(scene);
let physics:CollisionWorld;
beforeAll(async()=>{physics=await CollisionWorld.create(world.boxes,world.spawn,world.meshes);});
afterAll(()=>{
  physics.dispose();
  scene.traverse(object=>{if(object instanceof Mesh){object.geometry.dispose();for(const material of Array.isArray(object.material)?object.material:[object.material])material.dispose();}});
});

it('lands on both actual imported survey roofs and hands directly to walking',()=>{
  for(const pad of data.pads) {
    const [x,y,z]=pad.center;
    physics.teleport(new Vector3(x,y+pad.size[1]/2+bodyHeight+4,z));
    const player=new PlayerController(physics,world.bounds,world.isWater);player.mode='AIRBORNE';player.velocity.y=-3;
    for(let step=0;step<360;step++)player.step(idleInput(),0,0,tuning.step);
    expect(player.mode).toBe('GROUNDED');expect(player.lastLanding).toBe('safe');expect(player.surfaceId).toBe(pad.id);
    const start=player.position.clone();
    for(let step=0;step<30;step++)player.step({...idleInput(),right:1,vertical:-1},0,0,tuning.step);
    expect(player.mode).toBe('GROUNDED');expect(player.position.x-start.x).toBeGreaterThan(1.4);expect(player.velocity.x).toBeCloseTo(tuning.walkSpeed,1);expect(player.recoveryCount).toBe(0);
  }
});

it('walks the imported Market Street slope without ground snags or recovery',()=>{
  const x=163.885,z=188.664;
  physics.teleport(new Vector3(x,terrainHeight(data.terrain,data.extent,x,z)+bodyHeight+.02,z));
  const player=new PlayerController(physics,world.bounds,world.isWater),start=player.position.clone();
  const yaw=Math.atan2(-(220.569-x),-(131.135-z));
  for(let step=0;step<300;step++)player.step({...idleInput(),forward:1},yaw,0,tuning.step);
  expect(player.mode).toBe('GROUNDED');expect(player.surfaceId).toBe('sf-terrain');
  expect(player.position.distanceTo(start)).toBeGreaterThan(20);expect(player.recoveryCount).toBe(0);
});

it('keeps every shipped street face at the intended 2.5 cm terrain offset',()=>{
  const geometry=roadGeometry(data.roads,data.terrain,data.extent),positions=geometry.getAttribute('position');
  try {
    let maximumError=0;
    for(let i=0;i<positions.count;i+=3) {
      const point=new Vector3();
      for(let j=0;j<3;j++)point.add(new Vector3().fromBufferAttribute(positions,i+j));point.divideScalar(3);
      maximumError=Math.max(maximumError,Math.abs(point.y-terrainHeight(data.terrain,data.extent,point.x,point.z)-.025));
    }
    expect(maximumError).toBeLessThan(.0001);
  } finally {geometry.dispose();}
});
