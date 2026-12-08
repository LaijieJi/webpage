import { test, expect } from 'vitest';
import { saveSpot, loadSpot } from './spot.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a saved spot round-trips', () => {
  const s = memory();
  saveSpot({ room: 'living', x: 1, z: 2, view: 'side', flip: true }, s);
  expect(loadSpot(s)).toEqual({ room: 'living', x: 1, z: 2, view: 'side', flip: true });
});

test('junk, unbuilt rooms and bad numbers are refused', () => {
  const s = memory();
  expect(loadSpot(s)).toBe(null);
  s.setItem('lj-house-spot', '{bad'); expect(loadSpot(s)).toBe(null);
  s.setItem('lj-house-spot', JSON.stringify({ room: 'kitchen', x: 0, z: 0, view: 'front', flip: false })); expect(loadSpot(s)).toBe(null);
  s.setItem('lj-house-spot', JSON.stringify({ room: 'living', x: 'a', z: 0, view: 'front', flip: false })); expect(loadSpot(s)).toBe(null);
  s.setItem('lj-house-spot', JSON.stringify({ room: 'nowhere', x: 0, z: 0 })); expect(loadSpot(s)).toBe(null);
});

test('a storage that throws is survived', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  expect(() => saveSpot({ room: 'living', x: 0, z: 0, view: 'front', flip: false }, broken)).not.toThrow();
  expect(loadSpot(broken)).toBe(null);
});
