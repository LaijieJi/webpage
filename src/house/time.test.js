import { test, expect } from 'vitest';
import { momentFrom } from './time.js';

const now = new Date('2026-12-08T10:00:00Z'); // 11:00 in Valencia

test('?at= picks any moment', () => {
  expect(momentFrom('?at=2026-06-21T19:35:00Z', now).toISOString()).toBe('2026-06-21T19:35:00.000Z');
});

test('?t= picks a time today in Valencia', () => {
  expect(momentFrom('?t=19:30', now).toISOString()).toBe('2026-12-08T18:30:00.000Z');
});

test('nothing, or junk, is now', () => {
  expect(momentFrom('', now)).toEqual(now);
  expect(momentFrom('?at=yesterday&t=25:99x', now)).toEqual(now);
});
