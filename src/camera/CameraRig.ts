import { PerspectiveCamera, Vector3 } from 'three';
import { bodyHeight, tuning } from '../config/tuning';
import type { PlayerController } from '../player/PlayerController';

export class CameraRig {
  readonly camera = new PerspectiveCamera(tuning.fov, 1, 0.08, 1800);
  private position = new Vector3();
  reducedMotion = true;

  update(player: PlayerController, yaw: number, pitch: number, alpha: number, roll = 0): void {
    this.position.lerpVectors(player.previous, player.position, alpha);
    this.camera.position.copy(this.position);
    this.camera.position.sub(player.physics.origin);
    this.camera.position.y += tuning.eyeHeight - bodyHeight;
    this.camera.rotation.set(pitch, yaw, roll, 'YXZ');
    const fov = tuning.fov + (this.reducedMotion ? 0 : Math.min(8, player.velocity.length() / tuning.boostSpeed * 8));
    if (Math.abs(this.camera.fov - fov) > 0.01) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
