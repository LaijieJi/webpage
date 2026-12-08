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

test('in portrait both side walls stay in view wherever you stand', () => {
  const room = ROOMS.entrance, aspect = 390 / 800;
  for (const x of [-(room.w / 2 - 0.6), 0, room.w / 2 - 0.6]) {
    const c = cameraFor(aspect, { x, z: 0 }, room);
    const half = Math.atan(Math.tan((c.fov * Math.PI) / 360) * aspect); // horizontal half-angle
    const dz = c.position[2] - (-room.d / 2), dist = Math.hypot(dz, c.position[1] - 1.2);
    for (const wall of [-room.w / 2, room.w / 2]) expect(Math.abs(Math.atan((wall - c.position[0]) / dist))).toBeLessThanOrEqual(half + 1e-6);
  }
});

test('a smaller room brings the camera closer, so it fills the screen', () => {
  const far = (room) => { const c = cameraFor(1.6, { x: 0, z: 0 }, room); return Math.hypot(...c.position.map((v, i) => v - c.target[i])); };
  expect(far(ROOMS.kitchen)).toBeLessThan(far(ROOMS.entrance) * 0.9);
});
