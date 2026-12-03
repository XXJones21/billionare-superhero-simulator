import {expect,it} from 'vitest';
import {Color,DirectionalLight,Fog,HemisphereLight,Scene,Vector3} from 'three';
import {DayNightCycle} from './DayNightCycle';
import {RegionalSky} from './RegionalSky';
it('retains readable fill, smooth dawn and relative lighting through origin shifts',()=>{
 const scene=new Scene();scene.background=new Color();scene.fog=new Fog(0,1100,3200);const lights={sky:new HemisphereLight(),sun:new DirectionalLight()},cycle=new DayNightCycle(scene,lights);
 const a=new Vector3(2300,300,500);cycle.update(0,a);expect(lights.sky.intensity).toBeGreaterThan(.8);const direction=lights.sun.position.clone().sub(lights.sun.target.position);cycle.update(0,new Vector3(300,300,500));expect(lights.sun.position.clone().sub(lights.sun.target.position).distanceTo(direction)).toBeLessThan(.001);
 cycle.update(6.38,a);const color=lights.sun.color.clone();cycle.update(6.39,a);
 expect(Math.abs(color.r-lights.sun.color.r)).toBeLessThan(.01);expect(scene.fog.far).toBe(3200);
});
it('moves the temporary sky with rebasing and changes celestial cues and colors with the clock',()=>{
 const scene=new Scene();scene.background=new Color();scene.fog=new Fog(0,7000,25000);
 const backdrop=new RegionalSky(scene),cycle=new DayNightCycle(scene,{sky:new HemisphereLight(),sun:new DirectionalLight(),backdrop});
 cycle.update(12,new Vector3(2400,600,500));const noon=backdrop.material.uniforms.zenith.value.clone();expect(backdrop.material.uniforms.sunDirection.value.y).toBeGreaterThan(.9);
 cycle.update(0,new Vector3(400,600,500));expect(backdrop.mesh.position.toArray()).toEqual([400,600,500]);expect(backdrop.material.uniforms.sunDirection.value.y).toBeLessThan(-.9);
 expect(backdrop.material.uniforms.zenith.value.r).toBeLessThan(noon.r);expect(backdrop.material.uniforms.horizon.value.equals(scene.fog.color)).toBe(true);expect(scene.fog.far).toBe(25000);expect(backdrop.material.depthWrite).toBe(false);
 backdrop.mesh.geometry.dispose();backdrop.material.dispose();
});
