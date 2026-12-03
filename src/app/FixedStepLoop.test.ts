import { describe, expect, it } from 'vitest';
import { FixedStepLoop } from './FixedStepLoop';

describe('fixed step timing', () => {
  it.each([30, 60, 144])('simulates equal time at %i Hz', (hz) => {
    const loop = new FixedStepLoop();
    let distance = 0;
    for (let i = 0; i < hz * 10; i++) loop.advance(1 / hz, (dt) => { distance += 7 * dt; });
    expect(distance).toBeCloseTo(70, 6);
  });
  it('bounds work after a long stall', () => {
    const loop = new FixedStepLoop(); let calls = 0;
    loop.advance(20, () => calls++);
    expect(calls).toBe(5);
    expect(loop.droppedSeconds).toBeGreaterThan(19);
  });
  it('clears time debt on pause', () => {
    const loop = new FixedStepLoop(); let calls = 0;
    loop.advance(0.01, () => calls++); loop.reset();
    loop.advance(0.01, () => calls++);
    expect(calls).toBe(0);
  });
});
