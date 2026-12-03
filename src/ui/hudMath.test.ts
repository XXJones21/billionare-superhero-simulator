import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { headingDegrees, projectDirection } from './hudMath';

describe('navigation instruments', () => {
  it('wraps headings and matches world north/east', () => {
    expect(headingDegrees(0)).toBe(0);
    expect(headingDegrees(-Math.PI / 2)).toBe(90);
    expect(headingDegrees(Math.PI / 2)).toBe(270);
    expect(headingDegrees(8 * Math.PI)).toBeCloseTo(0);
  });
  it('projects the center and rejects directions behind the camera', () => {
    const camera = new PerspectiveCamera(75, 16 / 9);
    expect(projectDirection(new Vector3(0, 0, -1), camera)).toEqual({ x: 0, y: -0, front: true });
    expect(projectDirection(new Vector3(0, 0, 1), camera).front).toBe(false);
    camera.rotation.set(0.4, -1.2, 0.7, 'YXZ');
    const aim = camera.getWorldDirection(new Vector3());
    const p = projectDirection(aim, camera);
    expect(p.x).toBeCloseTo(0); expect(p.y).toBeCloseTo(0);
  });
  it('rotates world horizon with the camera roll', () => {
    const camera = new PerspectiveCamera(75, 1);
    const direction = new Vector3(1, 0, -10);
    const level = projectDirection(direction, camera);
    camera.rotation.z = Math.PI / 2;
    const banked = projectDirection(direction, camera);
    expect(level.x).toBeGreaterThan(0); expect(level.y).toBeCloseTo(0);
    expect(banked.x).toBeCloseTo(0); expect(banked.y).toBeCloseTo(level.x);
  });
});
