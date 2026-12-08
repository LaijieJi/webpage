import { test, expect } from 'vitest';
import { lifeAt, STOPS } from './life.js';

test('the top of the route is 2004 in Málaga, the end is 2026', () => {
  expect(lifeAt(0)).toMatchObject({ i: 0, year: 2004, drawn: 0 });
  expect(lifeAt(1)).toMatchObject({ i: STOPS.length - 1, year: 2026, drawn: 1 });
});

test('between two stops the year counts up and the line draws on', () => {
  const half = lifeAt((2 + 0.5) / (STOPS.length - 1)); // halfway Águilas → Ribarroja
  expect(half.i).toBe(2);
  expect(half.year).toBe(2010);
  expect(half.drawn).toBeGreaterThan(lifeAt(2 / (STOPS.length - 1)).drawn);
});

test('progress outside 0..1 is held at the ends', () => {
  expect(lifeAt(-3).year).toBe(2004);
  expect(lifeAt(7).year).toBe(2026);
});
