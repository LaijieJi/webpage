// The swipe up from the bar at the foot of the screen: the app follows the
// finger, and on letting go flies into its icon or springs back open.

// where the app is for a finger that has moved (dx, dy) on a screen H tall:
// its foot stays under the finger while it shrinks. p: how far along, 0..1
export function follow(dx, dy, H) {
  const up = Math.max(0, -dy);
  const s = Math.max(0.35, 1 - (0.8 * up) / H);
  return { x: dx * Math.min(1, up / (H * 0.12)), y: ((1 - s) * H) / 2 - up, s, p: Math.min(1, up / (H * 0.6)) };
}

// the finger that would hold an app where it is: to catch one on its way back
export const fingerAt = ({ x, s }, H) => ({ dx: x, dy: (-(1 - s) * H) / 0.8 });

// let go: far enough or fast enough upwards, unless it was on its way back down (vy in px/ms)
export const goesHome = (dy, H, vy) => vy < -0.4 || (-dy > H * 0.2 && vy < 0.2);

// speed over the last moments of a drag, from its samples { t, x, y }
export function speed(samples, now) {
  const recent = samples.filter((s) => now - s.t < 100);
  const a = recent[0], b = recent.at(-1);
  if (!a) return { x: 0, y: 0 };
  const ms = Math.max(8, b.t - a.t); // a flick can arrive all at once
  return { x: (b.x - a.x) / ms, y: (b.y - a.y) / ms };
}

// A spring from one place to another that sets off at the finger's speed and
// doesn't bounce, as evenly spaced frames.
export function spring(from, to, v = { x: 0, y: 0 }, ms = 420, n = 30) {
  const w = 7.5 / ms;
  const at = (k, t) => to[k] + (from[k] - to[k] + ((v[k] || 0) + w * (from[k] - to[k])) * t) * Math.exp(-w * t);
  return Array.from({ length: n + 1 }, (_, i) => (i === n ? { x: to.x, y: to.y, s: to.s } : { x: at('x', (i / n) * ms), y: at('y', (i / n) * ms), s: at('s', (i / n) * ms) }));
}
