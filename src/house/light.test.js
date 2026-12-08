import { test, expect } from 'vitest';
import { houseLightAt } from './light.js';

const at = (iso) => houseLightAt(new Date(iso));

test('noon in June is day, late night is night', () => {
  expect(at('2026-06-21T10:00Z').phase).toBe('day');
  expect(at('2026-06-21T23:30Z').phase).toBe('night');
});

test('sunset over Valencia is dusk', () => {
  expect(at('2026-06-21T19:35Z').phase).toBe('dusk');
});

test('the lamp is brighter at night than by day, the window the other way round', () => {
  const day = at('2026-06-21T10:00Z'), night = at('2026-06-21T23:30Z');
  expect(night.lamp).toBeGreaterThan(day.lamp);
  expect(day.window.intensity).toBeGreaterThan(night.window.intensity);
});

test('colours are hex strings', () => {
  const l = at('2026-06-21T19:35Z');
  [l.window.color, l.ambient.color, ...l.sky].forEach((c) => expect(c).toMatch(/^#[0-9a-f]{6}$/));
});
