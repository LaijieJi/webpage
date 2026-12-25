import { test, expect } from 'vitest';
import { follow, fingerAt, goesHome, speed, spring } from './swipe.js';

test('the foot of the app stays under the finger', () => {
  const H = 800, a = follow(0, -300, H);
  expect(H / 2 + a.y + (a.s * H) / 2).toBeCloseTo(H - 300);
  expect(follow(40, 60, H)).toMatchObject({ x: 0, y: 0, s: 1, p: 0 }); // downwards there is nowhere to go
});

test('an app caught on its way back does not jump', () => {
  const at = follow(80, -250, 800), { dx, dy } = fingerAt(at, 800);
  const again = follow(dx, dy, 800);
  for (const k of ['x', 'y', 's']) expect(again[k]).toBeCloseTo(at[k]);
});

test('far or fast goes home; a nudge or a change of mind does not', () => {
  expect(goesHome(-300, 800, 0)).toBe(true);
  expect(goesHome(-40, 800, -1)).toBe(true);
  expect(goesHome(-40, 800, 0)).toBe(false);
  expect(goesHome(-300, 800, 0.8)).toBe(false);
});

test('a finger that stopped before letting go has no speed', () => {
  const s = [{ t: 0, x: 0, y: 0 }, { t: 50, x: 0, y: -100 }];
  expect(speed(s, 50).y).toBeCloseTo(-2);
  expect(speed(s, 400)).toEqual({ x: 0, y: 0 });
  expect(speed([{ t: 0, x: 0, y: 0 }, { t: 3, x: 0, y: -80 }], 3).y).toBeLessThan(-0.4); // a flick that arrived all at once
});

test('the spring starts where it is let go, at its speed, and ends exactly there', () => {
  const f = spring({ x: 0, y: -200, s: 0.8 }, { x: 50, y: 100, s: 0.2 }, { x: 0, y: -1 });
  expect(f[0]).toEqual({ x: 0, y: -200, s: 0.8 });
  expect(f[1].y).toBeLessThan(-200); // still going up
  expect(f.at(-1)).toEqual({ x: 50, y: 100, s: 0.2 });
});
