import { test, expect } from 'vitest';
import { isNotch, notches } from './wheel.js';

test("a mouse wheel's notch is told from a trackpad", () => {
  expect(isNotch({ deltaY: 100, deltaMode: 0, wheelDeltaY: -120 })).toBe(true); // Chrome, Windows
  expect(isNotch({ deltaY: 4.000244140625, deltaMode: 0, wheelDeltaY: -120 })).toBe(true); // Chrome, Mac
  expect(isNotch({ deltaY: 3, deltaMode: 1 })).toBe(true); // Firefox, in lines
  for (const deltaY of [1, 7, 40, 80, -40]) expect(isNotch({ deltaY, deltaMode: 0, wheelDeltaY: -3 * deltaY }), deltaY).toBe(false);
  expect(isNotch({ deltaY: 40.2, deltaMode: 0, wheelDeltaY: -120 })).toBe(false); // a trackpad's, rounded
  expect(isNotch({ deltaY: 12, deltaMode: 0 })).toBe(false); // nothing to tell by: the browser's
});

test('one notch is one screen, a quick turn too; turning on, or back, moves again', () => {
  const run = (events) => { const move = notches(); return events.map(([timeStamp, deltaY]) => move({ timeStamp, deltaY })).filter(Boolean); };
  expect(run([[0, 100]])).toEqual([1]);
  expect(run([[0, 100], [80, 100], [160, 100]])).toEqual([1]);
  expect(run([[0, 100], [500, 100], [600, -100]])).toEqual([1, 1, -1]);
});
