import { test, expect } from 'vitest';
import { cameraFor } from './camera.js';
import { ROOMS, START } from './rooms.js';

const dist = (a) => { const c = cameraFor(a, START, ROOMS.entrance); return Math.hypot(...c.position.map((v, i) => v - c.target[i])); };

test('portrait pulls the camera back', () => {
  expect(dist(0.5)).toBeGreaterThan(dist(1.6));
});

test('in portrait the whole room width fits', () => {
  const c = cameraFor(0.5, { x: 0, z: 0 }, ROOMS.living);
  const vfov = (c.fov * Math.PI) / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * 0.5);
  const d = Math.hypot(...c.position.map((v, i) => v - c.target[i]));
  expect(2 * d * Math.tan(hfov / 2)).toBeGreaterThanOrEqual(ROOMS.living.w);
});

test('the camera follows the visitor', () => {
  const a = cameraFor(1.6, { x: -3, z: 0 }, ROOMS.living), b = cameraFor(1.6, { x: 3, z: 0 }, ROOMS.living);
  expect(b.target[0]).toBeGreaterThan(a.target[0]);
});

test('in portrait the camera never backs off more than 1.6× (fog would hide the room)', () => {
  const base = cameraFor(1.6, START, ROOMS.living), tall = cameraFor(0.45, START, ROOMS.living);
  const d = (c) => Math.hypot(...c.position.map((v, i) => v - c.target[i]));
  expect(d(tall)).toBeLessThanOrEqual(d(base) * 1.6 + 1e-9);
  expect(tall.fov).toBeGreaterThan(base.fov);
});
