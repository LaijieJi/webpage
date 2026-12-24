import { test, expect } from 'vitest';
import { pictured, playPutDown } from './runner.js';

const later = (ms) => new Promise((r) => setTimeout(r, ms));

test('a page waits for its main photo before it shows', async () => {
  let decoded;
  const el = { querySelectorAll: () => [{ decode: () => new Promise((r) => (decoded = r)) }] };
  let ready = false;
  const p = pictured(el, 500).then(() => (ready = true));
  await later(20);
  expect(ready).toBe(false);
  decoded();
  await p;
  expect(ready).toBe(true);
});

test('but never long: a photo that will not come is not waited for', async () => {
  const el = { querySelectorAll: () => [{ decode: () => new Promise(() => {}) }] };
  const t = Date.now();
  await pictured(el, 60);
  expect(Date.now() - t).toBeLessThan(300);
});

test('a broken photo does not hold the page', async () => {
  const el = { querySelectorAll: () => [{ decode: () => Promise.reject(new Error('broken')) }] };
  await expect(pictured(el, 500)).resolves.toBeUndefined();
});

test('a page that fails to load gives the phone back', async () => {
  let cancelled = 0;
  const screen = { animate: () => ({ cancel: () => cancelled++ }) };
  const steps = [{ name: 'screen-off', at: 0, ms: 1 }, { name: 'page-in', at: 1, ms: 1 }];
  await expect(playPutDown({ screen }, steps, { mobile: true, navigate: () => Promise.reject(new Error('offline')) })).rejects.toThrow('offline');
  expect(cancelled).toBe(1);
});
