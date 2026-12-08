import { test, expect } from 'vitest';
import { spineHeight } from './spine.js';

test('spine height follows the rating', () => {
  expect(spineHeight(5)).toBe(190);
  expect(spineHeight(4)).toBe(107);
  expect(spineHeight(0)).toBe(70);
});

test('a low rating never makes a spine vanish', () => {
  expect(spineHeight(1)).toBe(60);
  expect(spineHeight(undefined)).toBe(70);
});
