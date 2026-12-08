import { test, expect } from 'vitest';
import { pinFor } from './pins.js';

test('pins land on the map board, east is right and north is up', () => {
  const munich = pinFor([48.14, 11.58]), prague = pinFor([50.08, 14.43]), trieste = pinFor([45.65, 13.78]);
  [munich, prague, trieste].forEach((p) => { expect(p.x).toBeGreaterThanOrEqual(3); expect(p.x).toBeLessThanOrEqual(55); expect(p.y).toBeGreaterThanOrEqual(3); expect(p.y).toBeLessThanOrEqual(35); });
  expect(prague.x).toBeGreaterThan(munich.x);
  expect(prague.y).toBeLessThan(trieste.y);
});

test('no coordinates, no pin', () => {
  expect(pinFor(undefined)).toBe(null);
});
