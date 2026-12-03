import { PerspectiveCamera, Quaternion, Vector3 } from 'three';

export const headingDegrees = (yaw: number): number => ((-yaw * 180 / Math.PI) % 360 + 360) % 360;
export const signedDegrees = (angle: number): number => ((angle + 180) % 360 + 360) % 360 - 180;

// Projection uses the same view rotation and lens as the scene, including manual roll.
export function projectDirection(direction: Vector3, camera: PerspectiveCamera): { x: number; y: number; front: boolean } {
  const local = direction.clone().applyQuaternion(new Quaternion().copy(camera.quaternion).invert());
  const focal = 1 / Math.tan(camera.fov * Math.PI / 360);
  const depth = Math.max(0.001, Math.abs(local.z));
  return { x: local.x * focal / (depth * camera.aspect), y: -local.y * focal / depth, front: local.z < -0.001 };
}
