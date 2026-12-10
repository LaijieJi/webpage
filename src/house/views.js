// What you see through the windows: a few flat layers standing at different
// depths behind the wall, so the near ones slide past the far ones as you
// walk. Each is painted for the moment: sky colours, stars and the moon at
// night, the trees by season, windows across the way lit after dark.
import { seed } from './pixel.js';

export const HOLE = [1.7, 1.5]; // the window's opening, in units

// The rectangle a layer `depth` behind the wall must cover so that, from
// anywhere the camera goes, the hole never shows past its edge. The camera
// stands 17 to 30 units out, up to ~3 to either side, looking down.
export function layerRect({ at, y }, depth) {
  return {
    x: at,
    y: y - 0.205 * depth,
    w: 2 * (HOLE[0] / 2 + 0.05 + ((Math.abs(at) + 4) * depth) / 17),
    h: 2 * (HOLE[1] / 2 + 0.05 + 0.1 * depth)
  };
}

const season = (date) => {
  const m = date.getMonth();
  return m === 11 || m <= 1 ? 'winter' : m >= 9 ? 'autumn' : m <= 4 ? 'spring' : 'summer';
};

/* ---- painters: (g, v) where v = { W, H, cx, cy, s, light, date };
   (cx, cy) is the middle of the window as seen from the usual spot, s is
   pixels per unit on this layer. ---- */

function sky(g, { W, H, cy, s, light, date }) {
  const [top, bottom] = light.sky, steps = 7;
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // the gradient spans what the window shows, then holds its last colour
  const y0 = cy - s * 1.1, y1 = cy + s * 0.6;
  g.rect(0, 0, W, H, top); // under the steps, so no row is left empty
  for (let i = 0; i < steps; i++) {
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    g.rect(0, i ? y : 0, W, i === steps - 1 ? H : Math.ceil((y1 - y0) / steps) + 1, mix(top, bottom, i / (steps - 1)));
    if (i) g.dither(0, y - 1, W, 2, mix(top, bottom, (i - 1) / (steps - 1)));
  }
  const r = seed(7);
  if (light.phase === 'night') {
    for (let i = 0; i < W * H / 90; i++) g.px(Math.floor(r() * W), Math.floor(r() * (cy - s * 0.2)), r() < 0.3 ? '#fff4d8' : '#9aa4d0');
    if (light.window.intensity > 0.1) { g.disc(Math.round(W * 0.68), Math.round(cy - s * 0.75), 4, '#f2ecd8'); g.px(Math.round(W * 0.68) + 1, Math.round(cy - s * 0.75) - 1, '#d8d0b8'); }
  } else {
    const col = light.phase === 'dusk' ? '#f4b48a' : '#f4f6fa', shadow = light.phase === 'dusk' ? '#c98a72' : '#d6deea';
    const n = season(date) === 'summer' ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(r() * W), y = Math.floor(cy - s * (0.6 + r() * 0.5)), w = 14 + Math.floor(r() * 18);
      g.rect(x, y, w, 3, col); g.rect(x + 3, y - 2, w - 8, 2, col); g.rect(x + 2, y + 3, w - 3, 1, shadow);
    }
  }
}

// The window shows only ~40 × 36 of the house's pixels, so everything out
// there is drawn small: a flat across the avenue is a 3 × 4 dark patch.

// across the avenue: a block of flats, balconies and blinds, the roof line
// with its water tank and aerial against the sky
function facade(g, { W, H, cy, s }) {
  const roof = Math.round(cy - s * 0.42);
  g.rect(0, roof, W, H - roof, '#d6b98e');
  g.rect(0, roof, W, 2, '#ecdcc0'); g.rect(0, roof + 2, W, 1, '#a88c66');
  g.rect(Math.round(W * 0.35), roof - 3, 5, 3, '#b8b0a4'); g.rect(Math.round(W * 0.35), roof - 3, 5, 1, '#d0c8bc');
  g.rect(Math.round(W * 0.6), roof - 6, 1, 6, '#5a5560'); g.rect(Math.round(W * 0.6) - 2, roof - 5, 5, 1, '#5a5560');
  for (const [x, y] of facadeWindows(W, H, roof)) {
    g.rect(x, y, 3, 4, '#2e2a34'); g.rect(x, y, 3, 1, '#8a6a4a');
    g.rect(x - 1, y + 4, 5, 1, '#5a4c48');
  }
}
function facadeWindows(W, H, roof) {
  const out = [];
  for (let y = roof + 5, row = 0; y < H - 5; y += 8, row++) for (let x = 2 + (row % 2 ? 0 : 0); x < W - 4; x += 6) out.push([x, y]);
  return out;
}
function facadeLights(g, v) {
  const r = seed(31 + v.date.getHours()), roof = Math.round(v.cy - v.s * 0.42), share = v.light.phase === 'night' ? 0.35 : 0.15;
  for (const [x, y] of facadeWindows(v.W, v.H, roof)) if (r() < share) g.rect(x, y + 1, 3, 3, r() < 0.7 ? '#e8b860' : '#aebfe0');
}

// the plane trees along the avenue, their crowns in the bottom corners;
// bare in winter, rust in autumn
function trees(g, { W, cx, cy, s, date }) {
  const k = season(date), r = seed(5);
  const leaf = { spring: ['#6f9446', '#8fb45a', '#4f6e34'], summer: ['#5a7d36', '#77984a', '#3e5a28'], autumn: ['#b0762e', '#d09a46', '#7e5222'], winter: null }[k];
  for (const side of [-1, 1]) {
    const x0 = Math.round(cx + side * s * 0.95), y0 = Math.round(cy + s * 0.85);
    // a few bare twigs reaching in from the corner
    g.line(x0, y0, x0 - side * 6, y0 - 9, '#4e3e34'); g.line(x0 - side * 3, y0 - 4, x0 - side * 9, y0 - 6, '#4e3e34'); g.line(x0, y0 - 2, x0 + side * 2, y0 - 12, '#4e3e34');
    if (!leaf) continue;
    for (let i = 0; i < 14; i++) {
      const x = x0 + Math.round((r() - 0.5 - side * 0.25) * 16), y = y0 + Math.round((r() - 0.7) * 14), rad = 1 + Math.floor(r() * 3);
      g.disc(x, y, rad, leaf[0]); g.px(x - 1, y - 1, leaf[1]); g.px(x + 1, y + rad - 1, leaf[2]);
    }
  }
}

// the building's inner gallery across the light well: glazed galleries on
// each floor, washing hanging inside, air-conditioning units on the wall
function galleries(g, { W, H, cy, s }) {
  const top = Math.round(cy - s * 0.58);
  g.rect(0, top, W, H - top, '#cfc8bc'); g.rect(0, top, W, 1, '#e4ded2');
  g.rect(Math.round(W * 0.8), top, 1, H - top, '#9a948a');
  for (const [x, y, w] of galleryPanes(W, H, top)) {
    g.rect(x, y, w, 6, '#5e6670'); g.rect(x, y - 1, w, 1, '#a8aeb6'); g.rect(x, y + 6, w, 1, '#a8aeb6');
    for (let i = 0; i <= w; i += 5) g.rect(x + i, y, 1, 6, '#a8aeb6');
    g.rect(x + 2, y + 1, 2, 3, '#d8d0c0'); g.rect(x + 12, y + 1, 2, 2, '#8a5a5a'); // washing behind the glass
    g.rect(x + w + 3, y + 2, 4, 3, '#ecebe6'); g.rect(x + w + 3, y + 3, 4, 1, '#b8b6ae'); // air conditioning
  }
}
function galleryPanes(W, H, top) {
  const out = [];
  for (let y = top + 4; y < H - 7; y += 10) out.push([3, y, Math.min(W - 12, Math.round(W * 0.62))]);
  return out;
}
function galleryLights(g, v) {
  const r = seed(43 + v.date.getHours()), top = Math.round(v.cy - v.s * 0.58), share = v.light.phase === 'night' ? 0.4 : 0.15;
  for (const [x, y, w] of galleryPanes(v.W, v.H, top)) for (let i = 0; i < w - 4; i += 5) if (r() < share) g.rect(x + i + 1, y, 4, 6, r() < 0.5 ? '#e8c070' : '#aebfe0');
}

// a washing line across the well, close by
function washing(g, { W, cx, cy, s }) {
  const y = Math.round(cy - s * 0.2);
  g.rect(0, y, W, 1, '#4a4650');
  [[-0.5, 6, 7, '#c8d4e0'], [-0.15, 5, 5, '#b0574e'], [0.15, 2, 3, '#e8e2d4'], [0.3, 2, 3, '#e8e2d4'], [0.5, 4, 6, '#5a6a8a']].forEach(([dx, w, h, c]) => {
    const x = Math.round(cx + dx * s); g.rect(x, y + 1, w, h, c); g.px(x, y, '#d8c8a0'); g.px(x + w - 1, y, '#d8c8a0');
  });
}

// `tint`: the layer darkens with the light (the sky paints its own colours);
// `lights`: what stays lit after dark, drawn on top, untinted
export const VIEWS = {
  avenue: { layers: [
    { depth: 9, paint: sky, tint: false, drift: true },
    { depth: 4.5, paint: facade, lights: facadeLights, tint: true },
    { depth: 1.1, paint: trees, tint: true, sway: true }
  ] },
  gallery: { layers: [
    { depth: 9, paint: sky, tint: false, drift: true },
    { depth: 2.8, paint: galleries, lights: galleryLights, tint: true },
    { depth: 0.9, paint: washing, tint: true, sway: true }
  ] }
};

// how dark the outside is: a tint for the layers that don't make their own light
export const tintFor = (light) => (light.phase === 'day' ? '#e4e4e4' : light.phase === 'dusk' ? '#c8988a' : '#3a4262');
