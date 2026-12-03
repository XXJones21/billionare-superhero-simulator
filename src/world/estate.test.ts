import {expect,it} from 'vitest';
import {Vector3} from 'three';
import {createEstate} from './hillsideEstate';
import {CollisionWorld} from '../physics/CollisionWorld';
import {PlayerController} from '../player/PlayerController';
import {idleInput} from '../input/InputManager';
it('estate doors support ordinary walking through workshop to terrace at distant coordinates',async()=>{
 const estate=createEstate([3000,57.221,24500]),physics=await CollisionWorld.create([],estate.facility.office);physics.addGeometry(estate.boxes,estate.meshes,estate.offset);physics.rebase(new Vector3(3000,0,25000));const player=new PlayerController(physics,{minX:2000,maxX:4000,minZ:24000,maxZ:26000});
 try{for(let i=0;i<900;i++)player.step({...idleInput(),forward:1},-Math.PI/2,0,1/60,false);expect(player.mode).toBe('GROUNDED');expect(player.position.x).toBeGreaterThan(3028);expect(player.position.y).toBeCloseTo(58.151,1);expect(player.recoveryCount).toBe(0);}
 finally{physics.dispose();}
});
it('coverage edge blocks departure but allows retreat without resetting',async()=>{
 const physics=await CollisionWorld.create([{id:'floor',center:[0,-.5,0],size:[100,1,100],color:0}],new Vector3(0,.93,0)),player=new PlayerController(physics,undefined,undefined,p=>p.x<5);
 try{for(let i=0;i<150;i++)player.step({...idleInput(),right:1},0,0,1/60);expect(player.position.x).toBeLessThan(5);expect(player.position.x).toBeGreaterThan(4.5);for(let i=0;i<120;i++)player.step({...idleInput(),right:-1},0,0,1/60);expect(player.position.x).toBeLessThan(0);expect(player.recoveryCount).toBe(0);}
 finally{physics.dispose();}
});
