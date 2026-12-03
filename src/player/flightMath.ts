import { Vector3 } from 'three';

export function brakeVelocity(velocity: Vector3, deceleration: number, dt: number): void {
  const speed = velocity.length();
  if (speed > 0) velocity.multiplyScalar(Math.max(0, speed - deceleration * dt) / speed);
}

export function getThrust(target: Vector3, forward: number, right: number, vertical: number, yaw: number, pitch: number): Vector3 {
  const cosine = Math.cos(pitch);
  target.set(
    -Math.sin(yaw) * cosine * forward + Math.cos(yaw) * right,
    Math.sin(pitch) * forward + vertical,
    -Math.cos(yaw) * cosine * forward - Math.sin(yaw) * right,
  );
  if (target.lengthSq() > 1) target.normalize();
  return target;
}
