// Pixel-art tools for the house: a pen that draws whole pixels on a 2D canvas,
// and the finish every sprite gets - a tinted outline (sel-out) and a rim of
// light along its top edges.

export const U = 24; // pixels per world unit

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function shade(h, f) {
  return '#' + hex(h).map((v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join('');
}

export function seed(n) {
  let s = n;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function finishPixels(s, W, H) {
  const o = new Uint8ClampedArray(s);
  const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : s[(y * W + x) * 4 + 3]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (s[i + 3] === 0) {
        const n = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([dx, dy]) => A(x + dx, y + dy) > 0);
        if (!n) continue;
        const j = ((y + n[1]) * W + x + n[0]) * 4;
        o[i] = s[j] * 0.36 + 8; o[i + 1] = s[j + 1] * 0.3 + 4; o[i + 2] = s[j + 2] * 0.42 + 16; o[i + 3] = 255;
      } else if (A(x, y - 1) === 0) {
        o[i] = Math.min(255, s[i] * 1.18 + 18); o[i + 1] = Math.min(255, s[i + 1] * 1.14 + 12); o[i + 2] = Math.min(255, s[i + 2] * 1.06 + 6);
      }
    }
  }
  return o;
}

export function pen(c) {
  const g = {
    px: (x, y, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, 1, 1); },
    rect: (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); },
    // a shaded block: light on top and left, dark on the bottom and right
    box: (x, y, w, h, base, lf = 1.18, df = 0.72) => {
      g.rect(x, y, w, h, base);
      g.rect(x, y, w, 1, shade(base, lf)); g.rect(x, y, 1, h, shade(base, (lf + 1) / 2));
      g.rect(x, y + h - 1, w, 1, shade(base, df)); g.rect(x + w - 1, y, 1, h, shade(base, df));
    },
    disc: (cx, cy, r, col, lit) => {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r * 0.6) continue;
        let k = col;
        if (lit) { const d = (x + y) / r; k = d < -0.9 ? shade(col, 1.22) : d > 0.8 ? shade(col, 0.72) : col; }
        g.px(cx + x, cy + y, k);
      }
    },
    line: (x0, y0, x1, y1, col) => {
      // Bresenham only terminates on whole pixels
      if (![x0, y0, x1, y1].every(Number.isInteger)) throw new RangeError('line needs integer endpoints');
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (;;) {
        g.px(x0, y0, col);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) { e += dy; x0 += sx; }
        if (e2 <= dx) { e += dx; y0 += sy; }
      }
    },
    // short streaks inside the box (wood grain)
    grain: (x, y, w, h, col, n, s) => {
      const r = seed(s);
      for (let i = 0; i < n; i++) {
        const gx = x + Math.floor(r() * w), len = Math.min(2 + Math.floor(r() * 6), x + w - gx);
        g.rect(gx, y + Math.floor(r() * h), len, 1, col);
      }
    },
    dither: (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = j % 2; i < w; i += 2) g.px(x + i, y + j, col); }
  };
  return g;
}

export function paintGrid(p, rows, pal, ox = 0, oy = 0) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && p.px(ox + x, oy + y, pal[ch])));
}

const domCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export function makeSprite(w, h, draw, createCanvas = domCanvas) {
  const k = createCanvas(w + 2, h + 2);
  const c = k.getContext('2d');
  c.translate(1, 1);
  draw(pen(c), c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const d = c.getImageData(0, 0, k.width, k.height);
  d.data.set(finishPixels(d.data, k.width, k.height));
  c.putImageData(d, 0, 0);
  return k;
}
