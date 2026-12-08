import { test, expect } from 'vitest';
import { lifeAt, STOPS } from './life.js';

const steps = Array.from({ length: 1001 }, (_, k) => k / 1000);

test('the top of the route is 2004 in Málaga, the end is 2026 in Valencia', () => {
  expect(lifeAt(0)).toMatchObject({ i: 0, year: 2004, drawn: 0 });
  expect(lifeAt(1)).toMatchObject({ i: STOPS.length - 1, year: 2026, drawn: 1 });
});

test('the year never runs ahead of the place it shows', () => {
  steps.forEach((p) => {
    const { i, year } = lifeAt(p);
    expect(year).toBeGreaterThanOrEqual(STOPS[i].year);
    if (i < STOPS.length - 1) expect(year).toBeLessThan(STOPS[i + 1].year);
  });
});

test('Valencia arrives before the end of the scroll and stays', () => {
  expect(lifeAt(0.9).i).toBe(STOPS.length - 1);
});

test('each stop holds a while before the line moves on', () => {
  const arrive = steps.find((p) => lifeAt(p).i === 2); // reaching Águilas
  const held = lifeAt(arrive + 0.02);
  expect(held.i).toBe(2);
  expect(held.year).toBe(2007);
  expect(held.drawn).toBeCloseTo(lifeAt(arrive).drawn, 5);
});

test('the line only ever draws forward', () => {
  steps.slice(1).forEach((p, k) => expect(lifeAt(p).drawn).toBeGreaterThanOrEqual(lifeAt(steps[k]).drawn));
});

test('progress outside 0..1 is held at the ends', () => {
  expect(lifeAt(-3).year).toBe(2004);
  expect(lifeAt(7).year).toBe(2026);
});
