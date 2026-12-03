import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bodyHeight } from '../config/tuning';
import { inPolygon, type Ring, type TerrainData } from './geoMath';
import type { TriangleCollider, WorldDefinition } from './WorldDefinition';
import { roadGeometry } from './roadGeometry';
import { createTower, towerSourceId } from './foundryTower';
import type { SolidBox } from './worldData';

export interface CityData {
  schemaVersion: number; id: string; extent: number; terrain: TerrainData;
  land: Ring[][];
  buildings: { id: string; rings: Ring[]; base: number; roof: number; height: number; heightSource: string }[];
  roads: { id: string; name: string; points: number[][] }[];
  pads: { id: string; name: string; center: [number, number, number]; size: [number, number, number] }[];
}
export function validateCity(data: CityData): void {
  if (data.schemaVersion !== 1 || data.id !== 'sf-sample' || data.extent !== 2000 || data.terrain?.size !== 129 || data.terrain.heights.length !== 129 ** 2 || !data.terrain.heights.every(Number.isFinite)) throw new Error('Invalid SF terrain payload');
  if (!Array.isArray(data.buildings) || data.buildings.length < 1 || data.buildings.length > 6000 || !data.roads?.length || data.pads?.length !== 2 || !data.land?.length) throw new Error('Missing SF map layers');
  const ringValid = (r: Ring) => r.length >= 4 && r.every(p => p.length === 2 && p.every(v => Number.isFinite(v) && Math.abs(v) <= 1001));
  if (!data.land.every(p => p.length > 0 && p.every(ringValid)) || !data.buildings.every(b => b.roof > b.base && Number.isFinite(b.roof) && b.roof < 550 && b.rings.length > 0 && b.rings.every(ringValid))) throw new Error('Invalid SF footprints');
  if (!data.roads.every(r => r.points.length >= 2 && r.points.every(p => p.length === 3 && p.every(Number.isFinite))) || !data.pads.every(p => p.center.length === 3 && p.center.every(Number.isFinite) && p.size.every(v => v > 0))) throw new Error('Invalid SF roads/pads');
}
export function terrainGeometry(data: CityData): THREE.BufferGeometry {
  const n = data.terrain.size, vertices = [], indices = [];
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
    vertices.push(-data.extent / 2 + col * data.extent / (n - 1), data.terrain.heights[row * n + col], -data.extent / 2 + row * data.extent / (n - 1));
    if (row < n - 1 && col < n - 1) { const a = row * n + col; indices.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}
export function buildingGeometry(building: CityData['buildings'][number]): THREE.BufferGeometry {
  const path = (ring: Ring) => ring.map(([x, z]) => new THREE.Vector2(x, -z));
  const shape = new THREE.Shape(path(building.rings[0]));
  shape.holes = building.rings.slice(1).map(ring => new THREE.Path(path(ring)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: building.roof - building.base, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, building.base, 0);
  g.deleteAttribute('uv'); g.clearGroups();
  return g;
}
export function collider(id: string, geometry: THREE.BufferGeometry): TriangleCollider {
  const position = geometry.getAttribute('position');
  return { id, vertices: new Float32Array(position.array), indices: geometry.index ? new Uint32Array(geometry.index.array) : Uint32Array.from({ length: position.count }, (_, i) => i) };
}
export async function loadSFSample(startAtTower=false): Promise<WorldDefinition> {
  const base = `${import.meta.env.BASE_URL}world/sf-sample/`;
  const manifestResponse = await fetch(base + 'manifest.json');
  if (!manifestResponse.ok) throw new Error('SF manifest could not be loaded');
  const manifest = await manifestResponse.json() as { sha256: string };
  const response = await fetch(base + 'scene.json');
  if (!response.ok) throw new Error('SF scene could not be loaded');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > 8_000_000) throw new Error('SF sample exceeds its load budget');
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (hash !== manifest.sha256) throw new Error('SF map checksum mismatch; reload or rebuild the local map');
  const data = JSON.parse(new TextDecoder().decode(bytes)) as CityData;
  validateCity(data);
  return createSFWorld(data,startAtTower);
}
export function createSFWorld(data: CityData,startAtTower=false): WorldDefinition {
  const group = new THREE.Group();
  const source=data.buildings.find(b=>b.id===towerSourceId);
  if(!source)throw new Error('Foundry source footprint missing');
  const tower=createTower(source.roof);
  group.add(tower.group);
  const terrain = terrainGeometry(data);
  group.add(new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({ color: 0x969b86, roughness: 1 })));
  const meshes: TriangleCollider[] = [collider('sf-terrain', terrain),...tower.meshes];
  const buckets: THREE.BufferGeometry[][] = Array.from({ length: 8 }, () => []);
  for (const building of data.buildings) {
    let hash = 0; for (const c of building.id) hash = (hash * 31 + c.charCodeAt(0)) | 0;
    buckets[Math.abs(hash % buckets.length)].push(buildingGeometry(building.id===towerSourceId?{...building,roof:tower.truncatedRoof}:building));
  }
  const colors = [0xc5bba6,0xa7b6b5,0x8a9f9e,0xe0d7c0,0xc1c0b4,0x748b92,0x9da49d,0xd3c8b6];
  buckets.forEach((bucket, i) => {
    if (!bucket.length) return;
    const merged = mergeGeometries(bucket, false)!;
    bucket.forEach(g => g.dispose());
    group.add(new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.8 })));
    meshes.push(collider('sf-buildings-' + i, merged));
  });
  const roads = roadGeometry(data.roads,data.terrain,data.extent);
  group.add(new THREE.Mesh(roads,new THREE.MeshStandardMaterial({color:0x536163,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(data.extent,data.extent),new THREE.MeshStandardMaterial({color:0x337f91,roughness:0.4,metalness:0.15}));
  water.rotation.x=-Math.PI/2; water.position.y=0.25; group.add(water);
  const boxes:SolidBox[] = [...data.pads.map(p => ({...p,color:0x284647})),...tower.boxes];
  for (const pad of data.pads) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...pad.size), new THREE.MeshStandardMaterial({ color: 0x294d50 })); mesh.position.set(...pad.center); group.add(mesh);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6,3.9,48),new THREE.MeshBasicMaterial({color:0xc8ff9f,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2; ring.position.set(pad.center[0],pad.center[1]+0.21,pad.center[2]); group.add(ring);
  }
  const home=data.pads[0], target=data.pads[1];
  const spawn=new THREE.Vector3(home.center[0],home.center[1]+home.size[1]/2+bodyHeight+0.03,home.center[2]);
  return { id:startAtTower?'tower':'sf', boxes, meshes, spawn:startAtTower?tower.facility.office.clone():spawn, bounds:{minX:-960,maxX:960,minZ:-960,maxZ:960},facility:tower.facility,
    destination:startAtTower?{position:tower.facility.terrace.clone(),name:'FOUNDRY · HOME TERRACE'}:{position:new THREE.Vector3(target.center[0],target.center[1]+0.21,target.center[2]),name:'SURVEY LANDING ROOF'},
    yaw:startAtTower?tower.facility.yaw-Math.PI/2:Math.atan2(-(target.center[0]-home.center[0]),-(target.center[2]-home.center[2])),
    isWater:(x,z)=>!data.land.some(p=>inPolygon(x,z,p)),
    build(scene) {
      scene.background=new THREE.Color(0xb2ccd0); scene.fog=new THREE.Fog(0xb2ccd0,700,2700);
      scene.add(new THREE.HemisphereLight(0xe3f3ff,0x59634f,2.2));
      const sun=new THREE.DirectionalLight(0xffe1bc,3.4); sun.position.set(-300,700,400); scene.add(sun,group);
    },
  };
}
