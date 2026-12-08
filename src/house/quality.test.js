import { test, expect } from 'vitest';
import { pickTier, watchFrames } from './quality.js';

const env = (o) => ({ webgl: true, coarsePointer: false, cores: 8, saveData: false, ...o });

test('tiers', () => {
  expect(pickTier(env({ webgl: false }))).toBe('static');
  expect(pickTier(env({ coarsePointer: true }))).toBe('lite');
  expect(pickTier(env({ coarsePointer: true, cores: 2 }))).toBe('static');
  expect(pickTier(env({ saveData: true }))).toBe('static');
  expect(pickTier(env({}))).toBe('full');
});

test('slow frames trip once', () => {
  let n = 0;
  const feed = watchFrames(() => n++, { frames: 5 });
  for (let i = 0; i < 20; i++) feed(80);
  expect(n).toBe(1);
});

test('fast frames never trip', () => {
  let n = 0;
  const feed = watchFrames(() => n++, { frames: 5 });
  for (let i = 0; i < 20; i++) feed(16);
  expect(n).toBe(0);
});
