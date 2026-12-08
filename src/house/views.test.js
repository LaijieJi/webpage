import { test, expect } from 'vitest';
import { ROOMS } from './rooms.js';
import { cameraFor } from './camera.js';
import { layerRect, VIEWS, HOLE } from './views.js';

const rooms = Object.values(ROOMS).filter((r) => r.built && r.window);

test('every window looks out onto a view that exists', () => {
  rooms.forEach((r) => expect(VIEWS).toHaveProperty(r.window.view));
  expect(ROOMS.living.window.view).toBe('avenue');
  expect(ROOMS.bedroom.window.view).toBe('gallery');
});

test('each layer covers all you can see through the hole, from anywhere in the room, on any screen', () => {
  for (const room of rooms) {
    const { at, y } = room.window, wall = -room.d / 2;
    for (const { depth } of VIEWS[room.window.view].layers) {
      const r = layerRect(room.window, depth);
      for (const aspect of [0.45, 1, 1.6, 2.4]) for (let x = -room.w / 2 + 0.5; x <= room.w / 2 - 0.5; x += 1) for (let z = -room.d / 2 + 0.5; z <= room.d / 2 - 0.5; z += 1) {
        const cam = cameraFor(aspect, { x, z }, room).position;
        for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const p = [at + (cx * HOLE[0]) / 2, y + (cy * HOLE[1]) / 2, wall];
          const t = (wall - depth - cam[2]) / (p[2] - cam[2]);
          const hx = cam[0] + (p[0] - cam[0]) * t, hy = cam[1] + (p[1] - cam[1]) * t;
          expect(Math.abs(hx - r.x)).toBeLessThanOrEqual(r.w / 2);
          expect(Math.abs(hy - r.y)).toBeLessThanOrEqual(r.h / 2);
        }
      }
    }
  }
});
