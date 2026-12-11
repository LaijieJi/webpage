import { test, expect } from 'vitest';
import { lightAt } from './phone.js';

// times given in UTC; Valencia is UTC+1 in winter (these dates)
test("the desk's light follows the hour in Valencia", () => {
  expect(lightAt(new Date('2026-12-11T08:00:00Z'))).toBe('morning');   // 9:00
  expect(lightAt(new Date('2026-12-11T15:00:00Z'))).toBe('afternoon'); // 16:00
  expect(lightAt(new Date('2026-12-11T19:30:00Z'))).toBe('evening');   // 20:30
  expect(lightAt(new Date('2026-12-11T22:00:00Z'))).toBe('night');     // 23:00
  expect(lightAt(new Date('2026-12-11T05:00:00Z'))).toBe('night');     // 6:00
});

import { asSentence } from './text.js';
test('an excerpt shown as a lede ends with a full stop, once', () => {
  expect(asSentence('They keep on living')).toBe('They keep on living.');
  expect(asSentence('Already done.')).toBe('Already done.');
  expect(asSentence('Why?')).toBe('Why?');
  expect(asSentence('')).toBe('');
});
