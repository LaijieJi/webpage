// A fake pen for tests: records each call as the box of pixels it covers.
export function recordPen() {
  const calls = [];
  const p = new Proxy({}, { get: (_, k) => (...a) => calls.push([k, ...a]) });
  const boxes = () => calls.map(([k, a, b, c, d]) => {
    if (k === 'px') return { x: a, y: b, w: 1, h: 1 };
    if (k === 'disc') return { x: a - c, y: b - c, w: 2 * c + 1, h: 2 * c + 1 };
    if (k === 'line') return { x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(c - a) + 1, h: Math.abs(d - b) + 1 };
    return { x: a, y: b, w: c, h: d };
  });
  return { p, calls, boxes };
}
