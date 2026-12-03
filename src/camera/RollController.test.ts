import { describe, expect, it } from 'vitest';
import { RollController } from './RollController';

describe('deliberate aerial roll', () => {
  it('can complete a full roll and holds the bank on release', () => {
    const roll = new RollController();
    for (let i = 0; i < 120; i++) roll.step(1, false, true, 1 / 60);
    expect(roll.angle).toBeCloseTo(2 * Math.PI);
    roll.step(-1, false, true, 0.5);
    const bank = roll.angle;
    for (let i = 0; i < 60; i++) roll.step(0, false, true, 1 / 60);
    expect(roll.angle).toBe(bank);
    expect(roll.sample(0.5)).toBe(bank);
  });
  it('levels along the short arc and resets outside powered flight', () => {
    const roll = new RollController();
    roll.angle = 1.75 * Math.PI;
    for (let i = 0; i < 60; i++) roll.step(0, true, true, 1 / 60);
    expect(roll.angle).toBeCloseTo(2 * Math.PI, 2);
    roll.step(1, false, false, 1 / 60);
    expect(roll.sample(0.5)).toBe(0);
  });
});
