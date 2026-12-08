import { test, expect } from 'vitest';
import { railAt, CHAPTERS } from './life.js';

const dots = [10, 100, 200];

test('nothing drawn above the list', () => expect(railAt(-50, dots)).toEqual({ drawn: 0, lit: 0 }));
test('draws to the middle and lights the dots it passed', () => expect(railAt(150, dots)).toEqual({ drawn: 150, lit: 2 }));
test('a dot lights the moment the line reaches it', () => expect(railAt(100, dots).lit).toBe(2));
test('stops at the last dot', () => expect(railAt(900, dots)).toEqual({ drawn: 200, lit: 3 }));
test('Infinity (panel at its end) is the full rail', () => expect(railAt(Infinity, dots)).toEqual({ drawn: 200, lit: 3 }));

test('six chapters, oldest first, ending in Valencia', () => {
  expect(CHAPTERS.map((c) => c.year)).toEqual([2004, 2005, 2007, 2013, 2025, 2026]);
  expect(CHAPTERS.at(-1).place).toBe('Valencia');
  expect(CHAPTERS.every((c) => !/[·—]/.test(c.text))).toBe(true);
});
