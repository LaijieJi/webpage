import { test, expect } from 'vitest';
import { houseLightAt, dustIn, lightIn } from './light.js';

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

test('the dust in the window only shows as much as the light coming in', () => {
  const day = dustIn({ window: { color: '#fff4e2', intensity: 2.2 } });
  const moon = dustIn({ window: { color: '#bcd0ff', intensity: 0.5 } });
  const dark = dustIn({ window: { color: '#2a3050', intensity: 0.08 } });
  expect(day.opacity).toBeGreaterThan(0.8);
  expect(moon.opacity).toBeLessThan(day.opacity / 3);
  expect(dark.opacity).toBeLessThan(0.05);
  expect(moon.color).toBe('#bcd0ff');
});

test('underground, it is the same at noon as at midnight: no sun, the strip lights on', () => {
  const noon = lightIn({ underground: true }, at('2026-06-21T10:00Z')), night = lightIn({ underground: true }, at('2026-06-21T23:30Z'));
  expect(noon).toEqual(night);
  expect(noon.window.intensity).toBe(0);
  expect(noon.lamp).toBe(at('2026-06-21T23:30Z').lamp);
  expect(lightIn({}, at('2026-06-21T10:00Z'))).toEqual(at('2026-06-21T10:00Z'));
});
