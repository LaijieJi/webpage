import { test, expect } from 'vitest';
import { phoneAwake, phoneLine } from './phone.js';

test('the phone is awake from 8 to 23, Valencia time', () => {
  expect(phoneAwake(new Date('2026-06-21T10:00:00Z'))).toBe(true); // 12:00 summer
  expect(phoneAwake(new Date('2026-06-21T22:30:00Z'))).toBe(false); // 00:30
  expect(phoneAwake(new Date('2026-12-08T07:00:00Z'))).toBe(true); // 08:00 winter
  expect(phoneAwake(new Date('2026-12-08T22:00:00Z'))).toBe(false); // 23:00 winter
});

test('late at night the card says so', () => {
  expect(phoneLine(new Date('2026-06-21T10:00:00Z'))).toEqual({ title: 'Leave a message', lede: 'Email is the quickest way to reach me.' });
  expect(phoneLine(new Date('2026-06-21T22:30:00Z'))).toEqual({ title: "It's late here", lede: "Leave a message anyway. I'll read it in the morning." });
});
