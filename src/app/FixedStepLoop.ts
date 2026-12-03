import { tuning } from '../config/tuning';

export class FixedStepLoop {
  private accumulator = 0;
  droppedSeconds = 0;

  reset(): void { this.accumulator = 0; }

  advance(elapsed: number, tick: (dt: number) => void): number {
    if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
    const budget = tuning.step * tuning.maxSteps;
    const total = this.accumulator + elapsed;
    this.droppedSeconds += Math.max(0, total - budget);
    this.accumulator = Math.min(total, budget);
    let steps = 0;
    while (this.accumulator + 1e-10 >= tuning.step && steps < tuning.maxSteps) {
      tick(tuning.step);
      this.accumulator = Math.max(0, this.accumulator - tuning.step);
      steps++;
    }
    return this.accumulator / tuning.step;
  }
}
