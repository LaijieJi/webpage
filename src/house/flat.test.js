import { test, expect } from 'vitest';
import { layoutFlat } from './flat.js';
import { ROOMS } from './rooms.js';

test.each([360, 1200])('every object in a built room gets an on-screen hotspot at %ipx', (width) => {
  for (const room of Object.values(ROOMS).filter((r) => r.built)) {
    const { items, height } = layoutFlat(room, width);
    expect(items.filter((i) => i.kind === 'object')).toHaveLength(room.objects.length);
    items.forEach((i) => {
      expect(i.x).toBeGreaterThanOrEqual(0); expect(i.x + i.w).toBeLessThanOrEqual(width);
      expect(i.y).toBeGreaterThanOrEqual(0); expect(i.y + i.h).toBeLessThanOrEqual(height);
      expect(Math.min(i.w, i.h)).toBeGreaterThanOrEqual(24);
    });
  }
});

test('doors are hotspots too, so rooms can be crossed without WebGL', () => {
  const { items } = layoutFlat(ROOMS.living, 800);
  expect(items.filter((i) => i.kind === 'door').map((i) => i.item.to).sort()).toEqual(['entrance', 'kitchen', 'study']);
});
