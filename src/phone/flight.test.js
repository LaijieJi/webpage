import { test, expect } from 'vitest';
import { coverBox, seen } from './flight.js';

test('a landscape photo in an upright card is wider than the card, centred on it', () => {
  expect(coverBox({ left: 100, top: 0, width: 300, height: 600 }, 1.5)).toEqual({ left: -200, top: 0, width: 900, height: 600 });
});

test('only the card shows, at whatever size the picture is drawn', () => {
  const card = { left: 100, top: 0, width: 300, height: 600 }, box = coverBox(card, 1.5);
  expect(seen(box, card, 10)).toBe('inset(0.00px 300.00px 0.00px 300.00px round 10.00px)');
  expect(seen(box, card, 10, 2)).toBe('inset(0.00px 150.00px 0.00px 150.00px round 5.00px)');
});
