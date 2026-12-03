import { tuning } from '../config/tuning';

/** Deliberate suit roll around the view axis; never rotates the collision capsule. */
export class RollController {
  angle = 0;
  previous = 0;
  reset(): void { this.angle = 0; this.previous = 0; }
  step(input: number, level: boolean, flying: boolean, dt: number): void {
    if (!flying) { this.reset(); return; }
    this.previous = this.angle;
    if (level) {
      const shortest = Math.atan2(Math.sin(this.angle), Math.cos(this.angle));
      this.angle -= shortest * (1 - Math.exp(-tuning.rollLevelRate * dt));
    } else this.angle += input * tuning.rollSpeed * dt;
  }
  sample(alpha: number): number { return this.previous + (this.angle - this.previous) * alpha; }
}
