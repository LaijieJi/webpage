// The house's light at a given moment, from the real sky over Valencia:
// sun through the window by day, a warm low light at dusk, the lamp (and the
// moon, when it is up) at night.
import { sky } from './sky.js';

const lerp = (a, b, t) => a + (b - a) * t;
const LAMP_NIGHT = 12;

// Underground (the garage) no sky reaches: the strip lights, whatever the hour.
export const lightIn = (room, light) => (room.underground
  ? { phase: 'night', window: { color: '#2a3050', intensity: 0 }, lamp: LAMP_NIGHT, ambient: { color: '#3a3d48', intensity: 0.6 }, sky: ['#0e0c1e', '#232046'] }
  : light);

// The dust in the window shows only as much as the light coming through it.
export const dustIn = (light) => ({ color: light.window.color, opacity: 0.9 * Math.min(1, light.window.intensity / 2.2) ** 2 });

export function houseLightAt(date) {
  const { sun, moon } = sky(date);
  const el = sun.elevation;
  if (el >= 8) {
    return { phase: 'day', window: { color: '#fff4e2', intensity: 2.2 }, lamp: 1.5, ambient: { color: '#a8b4d8', intensity: 1.3 }, sky: ['#8fc3e8', '#d8eef6'] };
  }
  if (el >= -10) {
    const t = (el + 10) / 18; // 0 at the end of dusk, 1 just before day
    return { phase: 'dusk', window: { color: '#ff9a5a', intensity: lerp(0.9, 1.7, t) }, lamp: 11, ambient: { color: '#615a86', intensity: lerp(0.8, 1.1, t) }, sky: ['#3b2f6a', '#f6b46a'] };
  }
  const moonUp = moon.elevation > 0 && moon.lit > 0.25;
  return {
    phase: 'night',
    window: moonUp ? { color: '#bcd0ff', intensity: 0.5 * moon.lit } : { color: '#2a3050', intensity: 0.08 },
    lamp: LAMP_NIGHT,
    ambient: { color: '#3a3560', intensity: 0.55 },
    sky: ['#0e0c1e', '#232046']
  };
}
