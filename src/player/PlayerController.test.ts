import { afterEach, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { tuning } from '../config/tuning';
import { CollisionWorld } from '../physics/CollisionWorld';
import { idleInput } from '../input/InputManager';
import { solids } from '../world/worldData';
import { PlayerController } from './PlayerController';

let physics: CollisionWorld | undefined;
afterEach(() => { physics?.dispose(); physics = undefined; });
async function create(): Promise<PlayerController> {
  physics = await CollisionWorld.create(solids, PlayerController.spawn());
  return new PlayerController(physics);
}

describe('player integration', () => {
  it('reaches 700 km/h with forward boost and brakes to hover within 315 m', async () => {
    physics = await CollisionWorld.create([], new Vector3(0, 300, 0));
    const player = new PlayerController(physics, { minX: -5000, maxX: 5000, minZ: -5000, maxZ: 5000 });
    player.mode = 'AIRBORNE';
    for (let i = 0; i < 600; i++) player.step({ ...idleInput(), forward: 1, boost: true }, 0, 0, tuning.step);
    expect(player.velocity.length() * 3.6).toBeCloseTo(700, 5);
    const brakingStart = player.position.clone();
    for (let i = 0; i < 195; i++) player.step({ ...idleInput(), brake: true }, 0, 0, tuning.step);
    expect(player.velocity.length()).toBe(0);
    expect(player.position.distanceTo(brakingStart)).toBeGreaterThan(310);
    expect(player.position.distanceTo(brakingStart)).toBeLessThan(315);
    expect(player.recoveryCount).toBe(0);
    expect(player.mode).toBe('AIRBORNE');
  });
  it('remains supported at rest for ten seconds', async () => {
    const player = await create();
    for (let i = 0; i < 600; i++) player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.mode).toBe('GROUNDED');
    expect(player.position.y).toBeCloseTo(1.92, 1);
  });
  it('walks horizontally even when looking nearly vertical', async () => {
    let player = await create();
    for (let i = 0; i < 60; i++) player.step({ ...idleInput(), forward: 1 }, 0, 0, 1 / 60);
    const levelPosition = player.position.clone();
    physics!.dispose(); physics = undefined;
    player = await create();
    for (let i = 0; i < 60; i++) player.step({ ...idleInput(), forward: 1 }, 0, 1.49, 1 / 60);
    // Contact correction can reduce displacement; looking up must not change it.
    expect(player.position.distanceTo(levelPosition)).toBeLessThan(0.01);
    expect(player.position.z).toBeLessThan(16);
    expect(player.position.y).toBeCloseTo(1.92, 1);
    expect(player.mode).toBe('GROUNDED');
  });
  it('launches then brakes into stationary powered hover', async () => {
    const player = await create();
    player.step({ ...idleInput(), toggleFlight: true }, 0, 0, 1 / 60);
    for (let i = 0; i < 60; i++) player.step({ ...idleInput(), vertical: 1 }, 0, 0, 1 / 60);
    expect(player.mode).toBe('AIRBORNE');
    expect(player.heightAboveSurface).toBeGreaterThan(5);
    for (let i = 0; i < 60; i++) player.step({ ...idleInput(), brake: true }, 0, 0, 1 / 60);
    const height = player.position.y;
    for (let i = 0; i < 120; i++) player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.velocity.length()).toBeLessThan(0.01);
    expect(player.position.y).toBeCloseTo(height, 3);
  });
  it.each([['safe', -2], ['hard', -15]] as const)('classifies a %s landing using incoming velocity', async (expected, speed) => {
    const player = await create();
    physics!.teleport(new Vector3(0, 2.1, 12));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.velocity.set(0, speed, 0);
    for (let i = 0; i < 30; i++) player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.mode).toBe('GROUNDED');
    expect(player.lastLanding).toBe(expected);
  });
  it('returns to a valid pad and clears motion after crossing bounds', async () => {
    const player = await create();
    physics!.teleport(new Vector3(900, 20, 0));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.position.distanceTo(PlayerController.spawn())).toBeLessThan(0.01);
    expect(player.velocity.length()).toBe(0);
    expect(player.lastLanding).toBeNull();
  });
  it('jumps and lands without ever engaging powered flight', async () => {
    const player = await create();
    player.step({ ...idleInput(), jump: true }, 0, 0, 1 / 60);
    expect(player.mode).toBe('FALLING');
    let apex = player.position.y;
    for (let i = 0; i < 120; i++) {
      player.step(idleInput(), 0, 0, 1 / 60);
      expect(player.mode).not.toBe('AIRBORNE');
      apex = Math.max(apex, player.position.y);
    }
    expect(apex).toBeGreaterThan(2.9);
    expect(apex).toBeLessThan(3.2);
    expect(player.lastLanding).toBe('safe');
    expect(player.mode).toBe('GROUNDED');
    expect(player.position.y).toBeCloseTo(1.92, 1);
  });
  it('sprints faster, bounds diagonals, and stops promptly on release', async () => {
    const player = await create();
    for (let i = 0; i < 30; i++) player.step({ ...idleInput(), forward: 1, right: 1, boost: true }, 0, 0, 1 / 60);
    expect(Math.hypot(player.velocity.x, player.velocity.z)).toBeGreaterThan(6.5);
    expect(Math.hypot(player.velocity.x, player.velocity.z)).toBeLessThanOrEqual(7.01);
    const stoppedAt = player.position.clone();
    for (let i = 0; i < 20; i++) player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.velocity.length()).toBeLessThan(0.01);
    expect(player.position.distanceTo(stoppedAt)).toBeLessThan(0.5);
  });
  it('falls from a ledge and lands on the lower ground', async () => {
    const player = await create();
    physics!.teleport(new Vector3(13.7, 1.92, 20));
    player.position.copy(physics!.body.translation());
    let fell = false;
    for (let i = 0; i < 100; i++) {
      player.step({ ...idleInput(), right: 1 }, 0, 0, 1 / 60);
      fell ||= player.mode === 'FALLING';
      expect(player.mode).not.toBe('AIRBORNE');
    }
    expect(fell).toBe(true);
    expect(player.position.y).toBeCloseTo(0.92, 1);
    expect(player.mode).toBe('GROUNDED');
  });
  it('walks up the three terrace steps without launching', async () => {
    const player = await create();
    physics!.teleport(new Vector3(0, 0.92, -9));
    player.position.copy(physics!.body.translation());
    for (let i = 0; i < 120; i++) {
      player.step({ ...idleInput(), forward: -1 }, 0, 0, 1 / 60);
      expect(player.mode).not.toBe('AIRBORNE');
    }
    expect(player.position.z).toBeGreaterThan(-3);
    expect(player.position.y).toBeCloseTo(1.92, 1);
    expect(player.mode).toBe('GROUNDED');
  });
  it('disengages flight into gravity, and reengages before landing', async () => {
    const player = await create();
    physics!.teleport(new Vector3(0, 30, 12));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.step({ ...idleInput(), toggleFlight: true }, 0, 0, 1 / 60);
    for (let i = 0; i < 30; i++) player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.mode).toBe('FALLING');
    expect(player.velocity.y).toBeLessThan(-10);
    player.step({ ...idleInput(), toggleFlight: true }, 0, 0, 1 / 60);
    expect(player.mode).toBe('AIRBORNE');
    expect(player.velocity.y).toBeGreaterThan(0);
  });

  it('stops walking at a wall and reports resolved ground speed', async () => {
    const player = await create();
    physics!.teleport(new Vector3(60, 0.92, -38));
    player.position.copy(physics!.body.translation());
    for (let i = 0; i < 120; i++) player.step({ ...idleInput(), forward: 1, boost: true }, 0, 0, 1 / 60);
    expect(player.position.z).toBeGreaterThan(-39.65);
    expect(player.position.z).toBeLessThan(-39);
    expect(Math.abs(player.velocity.z)).toBeLessThan(0.1);
    expect(player.mode).toBe('GROUNDED');
  });
  it('walks down the terrace steps and keeps grounded locomotion', async () => {
    const player = await create();
    physics!.teleport(new Vector3(0, 1.92, -2));
    player.position.copy(physics!.body.translation());
    for (let i = 0; i < 120; i++) {
      player.step({ ...idleInput(), forward: 1 }, 0, 0, 1 / 60);
      expect(player.mode).not.toBe('AIRBORNE');
    }
    expect(player.position.z).toBeLessThan(-8);
    expect(player.position.y).toBeCloseTo(0.92, 1);
    expect(player.mode).toBe('GROUNDED');
  });

  it.each([[300, 305, 0], [-295, 300, Math.PI / 2], [300, -405, Math.PI], [-305, -400, -Math.PI / 2], [305, 305, Math.PI / 4]])('walks across open ground at %s, %s without snagging', async (x, z, yaw) => {
    const player = await create();
    physics!.teleport(new Vector3(x, 0.96, z));
    player.position.copy(physics!.body.translation());
    const start = player.position.clone();
    for (let i = 0; i < 180; i++) player.step({ ...idleInput(), forward: 1 }, yaw, 0, 1 / 60);
    expect(player.position.distanceTo(start)).toBeGreaterThan(12);
    expect(player.position.distanceTo(start)).toBeLessThan(14);
    expect(player.position.y).toBeGreaterThan(0.9);
    expect(player.position.y).toBeLessThan(1.02);
    expect(player.mode).toBe('GROUNDED');
  });

  it.each([[0, 12, 1], [45, 65, 0], [305, 305, 0], [0, -140, 28]])('walks immediately after powered touchdown at %s, %s', async (x, z, floor) => {
    const player = await create();
    physics!.teleport(new Vector3(x, floor + 4, z));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.velocity.set(0, -18, 0);
    for (let i = 0; i < 120 && player.mode === 'AIRBORNE'; i++) {
      player.step({ ...idleInput(), vertical: -1 }, 0, -1.2, 1 / 60);
    }
    expect(player.mode).toBe('GROUNDED');
    const landed = player.position.clone();
    for (let i = 0; i < 60; i++) {
      player.step({ ...idleInput(), forward: 1, vertical: -1 }, 0, -1.2, 1 / 60);
      expect(player.mode).toBe('GROUNDED');
    }
    expect(landed.z - player.position.z).toBeGreaterThan(3);
    expect(Math.abs(landed.y - player.position.y)).toBeLessThan(0.08);
  });

  it('uses walking input immediately when already supported despite residual upward flight velocity', async () => {
    const player = await create();
    physics!.teleport(new Vector3(0, 1.92, 12));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.velocity.set(0, 0.4, 0);
    player.step({ ...idleInput(), forward: 1 }, 0, 1.2, 1 / 60);
    expect(player.mode).toBe('GROUNDED');
    expect(player.velocity.y).toBe(0);
    expect(player.position.z).toBeLessThan(12);
  });

  it('ends flight momentum on a fast supported touchdown so foot controls respond', async () => {
    const player = await create();
    physics!.teleport(new Vector3(45, 0.94, 65));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    player.velocity.set(80, -10, 0);
    player.step(idleInput(), 0, 0, 1 / 60);
    expect(player.mode).toBe('GROUNDED');
    expect(player.lastLanding).toBe('hard');
    expect(player.velocity.length()).toBeLessThan(0.01);
  });

  it.each([201, 225, 245, 275, 295])('keeps walking after landing across floor tile offsets %s', async (offset) => {
    const player = await create();
    physics!.teleport(new Vector3(offset, 4, offset));
    player.position.copy(physics!.body.translation()); player.mode = 'AIRBORNE';
    for (let i = 0; i < 120 && player.mode === 'AIRBORNE'; i++) player.step({ ...idleInput(), vertical: -1 }, 0, 0, 1 / 60);
    expect(player.mode).toBe('GROUNDED');
    const landed = player.position.clone();
    for (let i = 0; i < 180; i++) player.step({ ...idleInput(), forward: 1 }, 0, 1.2, 1 / 60);
    expect(landed.z - player.position.z).toBeGreaterThan(10);
    expect(player.mode).toBe('GROUNDED');
    expect(player.velocity.length()).toBeGreaterThan(3);
  });

});
