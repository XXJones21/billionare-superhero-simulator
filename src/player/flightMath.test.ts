import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { brakeVelocity, getThrust } from './flightMath';

describe('flight vectors', () => {
  it('brakes to zero without reversing or adding energy', () => {
    const velocity = new Vector3(3, -4, 7);
    let lastSpeed = velocity.length();
    for (let i = 0; i < 100; i++) {
      brakeVelocity(velocity, 60, 1 / 60);
      expect(velocity.length()).toBeLessThanOrEqual(lastSpeed);
      expect(velocity.z).toBeGreaterThanOrEqual(0);
      lastSpeed = velocity.length();
    }
    expect(velocity.length()).toBe(0);
  });
  it('bounds combined forward, strafe, and ascend inputs at steep pitch', () => {
    for (const pitch of [-1.4, 0, 1.4]) {
      expect(getThrust(new Vector3(), 1, 1, 1, 0.7, pitch).length()).toBeCloseTo(1, 10);
    }
  });
  it('zero input produces no thrust', () => {
    expect(getThrust(new Vector3(), 0, 0, 0, 1, 1).length()).toBe(0);
  });
});
