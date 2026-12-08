import { test, expect } from 'vitest';
import { shade, seed, finishPixels, pen } from './pixel.js';

test('shade darkens and clamps', () => {
  expect(shade('#808080', 0.5)).toBe('#404040');
  expect(shade('#f0f0f0', 2)).toBe('#ffffff');
});

test('seed is deterministic', () => {
  const a = seed(7), b = seed(7);
  expect([a(), a()]).toEqual([b(), b()]);
});

test('finishPixels outlines the 4-neighbours and lights the top edge', () => {
  const d = new Uint8ClampedArray(3 * 3 * 4);
  d.set([100, 100, 100, 255], (1 * 3 + 1) * 4);
  const o = finishPixels(d, 3, 3);
  const at = (x, y) => Array.from(o.slice((y * 3 + x) * 4, (y * 3 + x) * 4 + 4));
  expect(at(1, 0)).toEqual([44, 34, 58, 255]); // above: outline
  expect(at(0, 0)[3]).toBe(0); // diagonal: untouched
  expect(at(1, 1)).toEqual([136, 126, 112, 255]); // top edge: rim light
  expect(d[(1 * 3 + 1) * 4]).toBe(100); // input not mutated
});

test('line refuses fractional endpoints', () => {
  const p = pen({ fillRect() {}, set fillStyle(v) {} });
  expect(() => p.line(0, 0, 2.5, 3, '#000')).toThrow(RangeError);
});
