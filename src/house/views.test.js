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

test('the sky fills its whole canvas: no band of nothing between the gradient steps', async () => {
  const { recordPen } = await import('./test-utils.js');
  const { houseLightAt } = await import('./light.js');
  for (const name of Object.keys(VIEWS)) {
    const layer = VIEWS[name].layers[0], W = 120, H = 54;
    for (const when of ['2026-06-21T10:00Z', '2026-06-21T19:20Z', '2026-06-21T23:30Z']) {
      const { p, calls } = recordPen();
      const sc = (24 * 18) / (18 + layer.depth); // as scene.js paints it
      layer.paint(p, { W, H, s: sc, cx: W / 2, cy: H / 2, light: houseLightAt(new Date(when)), date: new Date(when) });
      const rows = new Set();
      calls.filter(([k]) => k === 'rect').forEach(([, x, y, w, h]) => { if (x <= 0 && x + w >= W) for (let r = Math.max(0, y); r < Math.min(H, y + h); r++) rows.add(r); });
      expect(rows.size, `${name} ${when}`).toBe(H);
    }
  }
});
