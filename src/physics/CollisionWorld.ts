import type { TriangleCollider } from '../world/WorldDefinition';
import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { bodyHeight, tuning } from '../config/tuning';
import type { SolidBox } from '../world/worldData';

let initialization: Promise<void> | undefined;

export class CollisionWorld {
  readonly world: RAPIER.World;
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  readonly origin = new Vector3();
  private controller: RAPIER.KinematicCharacterController;
  private names = new Map<number, string>();
  private fixedPositions = new Map<number,Vector3>();
  private ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });

  static async create(boxes: SolidBox[], position: Vector3, meshes: TriangleCollider[] = []): Promise<CollisionWorld> {
    initialization ??= RAPIER.init();
    await initialization;
    return new CollisionWorld(boxes, position, meshes);
  }

  private constructor(boxes: SolidBox[], position: Vector3, meshes: TriangleCollider[]) {
    this.world = new RAPIER.World({ x: 0, y: 0, z: 0 });
    this.world.timestep = tuning.step;
    this.addGeometry(boxes,meshes);
    this.body = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(position.x, position.y, position.z));
    this.collider = this.world.createCollider(RAPIER.ColliderDesc.capsule(tuning.halfHeight, tuning.radius), this.body);
    this.controller = this.world.createCharacterController(tuning.skin);
    this.controller.setMaxSlopeClimbAngle(Math.PI / 4);
    this.controller.setMinSlopeSlideAngle(Math.PI / 3);
    this.controller.disableAutostep();
    this.controller.disableSnapToGround();
    this.world.step();
  }

  addGeometry(boxes:SolidBox[],meshes:TriangleCollider[],offset=new Vector3()):number[] {
    const handles:number[]=[];
    for (const box of boxes) {
      // Small finite floor colliders avoid inaccurate capsule contacts against a
      // kilometre-wide cuboid. Rendering can keep the same single floor mesh.
      const columns = box.collision === 'tiled-floor' ? Math.ceil(box.size[0] / 100) : 1;
      const rows = box.collision === 'tiled-floor' ? Math.ceil(box.size[2] / 100) : 1;
      const width = box.size[0] / columns, depth = box.size[2] / rows;
      for (let x = 0; x < columns; x++) for (let z = 0; z < rows; z++) {
        const descriptor = RAPIER.ColliderDesc.cuboid(width / 2, box.size[1] / 2, depth / 2).setTranslation(
          box.center[0] - box.size[0] / 2 + (x + 0.5) * width + offset.x-this.origin.x,
          box.center[1]+offset.y-this.origin.y,
          box.center[2] - box.size[2] / 2 + (z + 0.5) * depth +offset.z-this.origin.z,
        );
        if (box.yaw) descriptor.setRotation({x:0,y:Math.sin(box.yaw/2),z:0,w:Math.cos(box.yaw/2)});
        const collider = this.world.createCollider(descriptor);
        this.names.set(collider.handle, box.id);
        this.fixedPositions.set(collider.handle,new Vector3().copy(descriptor.translation).add(this.origin));
        handles.push(collider.handle);
      }
    }
    for (const mesh of meshes) {
      const collider = this.world.createCollider(RAPIER.ColliderDesc.trimesh(mesh.vertices, mesh.indices).setTranslation(offset.x-this.origin.x,offset.y-this.origin.y,offset.z-this.origin.z));
      this.names.set(collider.handle, mesh.id);
      this.fixedPositions.set(collider.handle,offset.clone());
      handles.push(collider.handle);
    }
    return handles;
  }

  removeGeometry(handles:number[]):void {
    for(const handle of handles){const c=this.world.getCollider(handle);if(c)this.world.removeCollider(c,true);this.names.delete(handle);this.fixedPositions.delete(handle);}
  }

  rebase(nextOrigin:Vector3):void {
    const shift=nextOrigin.clone().sub(this.origin);
    this.world.forEachCollider(c=>{const p=this.fixedPositions.get(c.handle);if(p)c.setTranslation({x:p.x-nextOrigin.x,y:p.y-nextOrigin.y,z:p.z-nextOrigin.z});});
    const p=this.body.translation(),position={x:p.x-shift.x,y:p.y-shift.y,z:p.z-shift.z};
    this.body.setTranslation(position,true);this.body.setNextKinematicTranslation(position);
    this.origin.copy(nextOrigin);this.world.step();
  }

  move(displacement: Vector3, walking = false): { normals: Vector3[]; grounded: boolean } {
    if (walking) {
      this.controller.enableAutostep(tuning.stepHeight, 0.2, false);
      this.controller.enableSnapToGround(0.15);
    } else {
      this.controller.disableAutostep();
      this.controller.disableSnapToGround();
    }
    this.controller.computeColliderMovement(this.collider, displacement);
    const corrected = this.controller.computedMovement();
    const position = this.body.translation();
    const normals: Vector3[] = [];
    for (let i = 0; i < this.controller.numComputedCollisions(); i++) {
      const hit = this.controller.computedCollision(i);
      if (hit) normals.push(new Vector3(hit.normal1.x, hit.normal1.y, hit.normal1.z));
    }
    this.body.setNextKinematicTranslation({ x: position.x + corrected.x, y: position.y + corrected.y, z: position.z + corrected.z });
    this.world.step();
    return { normals, grounded: this.controller.computedGrounded() };
  }

  surfaceBelow(): { distance: number; id: string | null; supporting: boolean } {
    const position = this.body.translation();
    Object.assign(this.ray.origin, position);
    const hit = this.world.castRayAndGetNormal(this.ray, 2000, true, undefined, undefined, this.collider, this.body);
    return hit ? {
      distance: Math.max(0, hit.timeOfImpact - bodyHeight),
      id: this.names.get(hit.collider.handle) ?? null,
      supporting: hit.normal.y > 0.7 && hit.timeOfImpact <= bodyHeight + tuning.skin + 0.05,
    } : { distance: position.y - bodyHeight, id: null, supporting: false };
  }

  segmentObstruction=(from:Vector3,to:Vector3):number|null=>{
    const direction=to.clone().sub(from),distance=direction.length();if(distance<1e-6)return null;direction.divideScalar(distance);
    const ray=new RAPIER.Ray(from.clone().sub(this.origin),direction);
    const hit=this.world.castRay(ray,distance,true,undefined,undefined,this.collider,this.body);return hit?.timeOfImpact??null;
  };

  teleport(position: Vector3): void {
    const local=position.clone().sub(this.origin);
    this.body.setTranslation(local, true);
    this.body.setNextKinematicTranslation(local);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.world.step();
  }

  dispose(): void { this.world.free(); }
}
