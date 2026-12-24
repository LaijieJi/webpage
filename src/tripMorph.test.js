import { test, expect } from 'vitest';
import { sharedTrip } from './tripMorph.js';

test('the photo is shared between the list and one trip, either way', () => {
  expect(sharedTrip('/trips/prague', '/trips')).toBe('prague');
  expect(sharedTrip('/trips', '/trips/prague')).toBe('prague');
  expect(sharedTrip('/trips/prague', '/trips/')).toBe('prague');
});

test('nothing is shared anywhere else', () => {
  for (const [to, from] of [['/trips/prague', '/trips/trieste'], ['/trips', '/'], ['/trips/prague', '/'], ['/books/to-live', '/books'], ['/trips', '/trips']]) {
    expect(sharedTrip(to, from), `${from} -> ${to}`).toBeNull();
  }
});
