import { afterEach, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { tuning } from '../config/tuning';
import { CollisionWorld } from './CollisionWorld';
import type { SolidBox } from '../world/worldData';

const wall: SolidBox = { id: 'wall', center: [0, 5, 0], size: [100, 10, 0.1], color: 0 };
let physics: CollisionWorld | undefined;
afterEach(() => { physics?.dispose(); physics = undefined; });

describe('real Rapier collision queries', () => {
  it.each([1 / 60, 1 / 30])('sweeps through a thin-wall crossing at dt=%f', async (dt) => {
    physics = await CollisionWorld.create([wall], new Vector3(0, 5, 1));
    const result = physics.move(new Vector3(0, 0, -tuning.boostSpeed * dt));
    expect(physics.body.translation().z).toBeGreaterThan(0.39);
    expect(result.normals.some((n) => n.z > 0.9)).toBe(true);
  });
  it('preserves tangential movement while stopping at a wall', async () => {
    physics = await CollisionWorld.create([wall], new Vector3(0, 5, 1));
    physics.move(new Vector3(2, 0, -4));
    expect(physics.body.translation().x).toBeGreaterThan(1.8);
    expect(physics.body.translation().z).toBeGreaterThan(0.39);
  });
});
