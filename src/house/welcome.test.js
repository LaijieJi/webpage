import { test, expect } from 'vitest';
import { welcomed, markWelcomed } from './welcome.js';

const store = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); } }; };
const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };

test('a new session is not yet welcomed', () => {
  expect(welcomed(store())).toBe(false);
});

test('once welcomed, the rest of the session starts folded', () => {
  const s = store();
  markWelcomed(s);
  expect(welcomed(s)).toBe(true);
});

test('blocked storage never throws', () => {
  expect(welcomed(blocked)).toBe(false);
  expect(() => markWelcomed(blocked)).not.toThrow();
});
