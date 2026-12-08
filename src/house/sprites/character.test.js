import { test, expect } from 'vitest';
import { VIEWS, PAL, CHAR, drawCharacter } from './character.js';
import { recordPen } from '../test-utils.js';

test.each(['front', 'back', 'side'])('%s grid is 24 rows of 18', (v) => {
  expect(VIEWS[v]).toHaveLength(24);
  VIEWS[v].forEach((row) => expect(row).toHaveLength(18));
});

test('every grid char is in the palette', () => {
  const chars = new Set(Object.values(VIEWS).flat().join('').replace(/\./g, ''));
  chars.forEach((c) => expect(PAL).toHaveProperty(c));
});

test.each([['front', 0], ['side', 1], ['back', 2], ['side', 2], ['front', 1]])('%s step %i stays inside 18×36', (v, s) => {
  const { p, boxes } = recordPen();
  drawCharacter(p, v, s);
  expect(boxes().length).toBeGreaterThan(0);
  boxes().forEach(({ x, y, w, h }) => {
    expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0);
    expect(x + w).toBeLessThanOrEqual(CHAR.w); expect(y + h).toBeLessThanOrEqual(CHAR.h);
  });
});
