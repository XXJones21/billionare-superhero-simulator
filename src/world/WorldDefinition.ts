import type {EnvironmentLights} from '../presentation/DayNightCycle';
import type { Group, Scene, Vector3 } from 'three';
import type { RegionStreamer, RegionalDestination } from './RegionStreamer';
import type { SolidBox } from './worldData';

export interface TriangleCollider { id: string; vertices: Float32Array; indices: Uint32Array }
export interface WorldBounds { minX: number; maxX: number; minZ: number; maxZ: number }
export interface ActivityRoom {id:'boardroom'|'studio'|'lounge';name:string;lift:Vector3;seat:Vector3;center:Vector3;floorY:number;}
export interface Facility {
  id: string; floorY: number; yaw: number;
  activities?: {meal:Vector3;bed?:Vector3};
  lift?:Vector3;rooms?:ActivityRoom[];
  office: Vector3; station: {id:string; position:Vector3; radius:number}; terrace: Vector3;
}
export interface WorldDefinition {
  id: 'playground' | 'sf' | 'tower' | 'bay';
  boxes: SolidBox[];
  meshes: TriangleCollider[];
  spawn: Vector3;
  bounds: WorldBounds;
  destination: { position: Vector3; name: string };
  yaw: number;
  isWater?: (x: number, z: number) => boolean;
  facility?: Facility;
  facilities?:Facility[];
  streaming?:RegionStreamer;
  renderRoot?:Group;
  destinations?:RegionalDestination[];
  environment?: EnvironmentLights;
  build(scene: Scene): void;
}

export function nearestFacility(world:WorldDefinition,position:Vector3):Facility|undefined {
 return (world.facilities??(world.facility?[world.facility]:[])).reduce<Facility|undefined>((best,f)=>!best||f.station.position.distanceToSquared(position)<best.station.position.distanceToSquared(position)?f:best,undefined);
}
