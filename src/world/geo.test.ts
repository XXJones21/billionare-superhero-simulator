import { describe, expect, it } from 'vitest';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { inPolygon, terrainHeight } from './geoMath';
import { buildingGeometry, terrainGeometry, type CityData } from './sfSample';
import { CollisionWorld } from '../physics/CollisionWorld';
import { roadGeometry } from './roadGeometry';

const footprint = { id: 'courtyard', base: 0, roof: 15, height: 15, heightSource: 'test', rings: [ [[-10,-10],[10,-10],[10,10],[-10,10],[-10,-10]], [[-3,-3],[-3,3],[3,3],[3,-3],[-3,-3]] ] };
describe('geographic geometry and collision', () => {
  it('drapes entire road faces over DEM ridges, including width and triangle crossings', () => {
    const terrain={size:3,heights:[0,8,0,5,-2,6,0,9,0]};
    const geometry=roadGeometry([{name:'MARKET ST',points:[[-9,99,-8],[9,99,8]]}],terrain,20);
    const material=new MeshBasicMaterial({side:DoubleSide}),mesh=new Mesh(geometry,material);mesh.updateMatrixWorld();
    const positions=geometry.getAttribute('position');
    // Face centroids detect interpolation errors that vertex-only checks miss.
    for(let i=0;i<positions.count;i+=3) {
      const point=new Vector3();
      for(let j=0;j<3;j++)point.add(new Vector3().fromBufferAttribute(positions,i+j));point.divideScalar(3);
      expect(point.y-terrainHeight(terrain,20,point.x,point.z)).toBeCloseTo(.025,4);
      const ray=new Raycaster(new Vector3(point.x,30,point.z),new Vector3(0,-1,0));
      expect(ray.intersectObject(mesh)[0].point.y).toBeCloseTo(point.y,4);
    }
    geometry.dispose();material.dispose();
  });
  it('preserves courtyards in footprint membership and rendered roofs', () => {
    expect(inPolygon(0, 0, footprint.rings)).toBe(false);
    expect(inPolygon(7, 0, footprint.rings)).toBe(true);
    const geometry = buildingGeometry(footprint), material = new MeshBasicMaterial({ side: DoubleSide });
    const mesh = new Mesh(geometry, material); mesh.updateMatrixWorld();
    const ray = new Raycaster(new Vector3(0,30,0),new Vector3(0,-1,0));
    expect(ray.intersectObject(mesh)).toHaveLength(0);
    ray.set(new Vector3(7,30,0),new Vector3(0,-1,0));
    expect(ray.intersectObject(mesh)[0].point.y).toBeCloseTo(15);
    geometry.dispose(); material.dispose();
  });
  it('uses identical terrain triangles for sampling, rendering, and physical support', async () => {
    const terrain = { size: 2, heights: [0, 2, 4, 8] };
    const geometry = terrainGeometry({ terrain, extent: 10 } as CityData);
    const physics = await CollisionWorld.create([], new Vector3(-2,20,-2), [{ id:'terrain',vertices:new Float32Array(geometry.getAttribute('position').array),indices:new Uint32Array(geometry.index!.array) }]);
    try {
      const expected = terrainHeight(terrain,10,-2,-2);
      expect(expected).toBeCloseTo(1.8);
      expect(20 - 0.9 - physics.surfaceBelow().distance).toBeCloseTo(expected,3);
      expect(terrainHeight(terrain,10,2,2)).toBeCloseTo(5);
    } finally { physics.dispose(); geometry.dispose(); }
  });
  it('keeps the courtyard empty in Rapier while its roof blocks a falling capsule', async () => {
    const geometry=buildingGeometry(footprint);
    const positions=geometry.getAttribute('position');
    const physics=await CollisionWorld.create([],new Vector3(7,20,0),[{id:'courtyard',vertices:new Float32Array(positions.array),indices:Uint32Array.from({length:positions.count},(_,i)=>i)}]);
    try {
      physics.move(new Vector3(0,-10,0));
      expect(physics.body.translation().y).toBeGreaterThan(15.89);
      physics.teleport(new Vector3(0,20,0)); physics.move(new Vector3(0,-10,0));
      expect(physics.body.translation().y).toBeCloseTo(10,2);
    } finally { physics.dispose(); geometry.dispose(); }
  });
});
