// The house without WebGL: each room drawn flat, as its three walls unfolded
// side by side (left | back | right) with the floor along the bottom.
// Everything you could walk to is a hotspot instead.
import { U, makeSprite } from './pixel.js';
import { FURNITURE } from './sprites/furniture.js';
import { ROOMS, WALL_H, spriteData } from './rooms.js';

const FLOOR_H = 1.5, MIN = 24;

const size = (sprite) => [(FURNITURE[sprite].w + 2) / U, (FURNITURE[sprite].h + 2) / U];

export function layoutFlat(room, width) {
  const { w, d } = room;
  const k = width / (2 * d + w);
  const height = Math.round((WALL_H + FLOOR_H) * k);
  // x of a point `at` along a wall, in units from the left edge of the strip
  const along = (wall, at) => (wall === 'left' ? d / 2 - at : wall === 'right' ? d + w + at + d / 2 : d + at + w / 2);
  const items = [];
  const push = (kind, item, cx, cy, sw, sh) => {
    let pw = Math.max(MIN, sw * k), ph = Math.max(MIN, sh * k);
    pw = Math.min(pw, width); ph = Math.min(ph, height);
    const x = Math.min(width - pw, Math.max(0, cx * k - pw / 2));
    const y = Math.min(height - ph, Math.max(0, cy * k - ph / 2));
    items.push({ kind, item, x, y, w: pw, h: ph, draw: { x: cx * k - (sw * k) / 2, y: cy * k - (sh * k) / 2, w: sw * k, h: sh * k } });
  };
  room.objects.forEach((o) => {
    const [sw, sh] = size(o.sprite);
    if (o.wall) push('object', o, along(o.wall, o.at), WALL_H - o.y, sw, sh);
    else {
      const floorY = WALL_H + ((o.z + d / 2) / d) * FLOOR_H; // nearer things stand lower
      push('object', o, along('back', o.x), floorY - sh / 2 - (o.y || 0), sw, sh);
    }
  });
  room.doors.forEach((door) => {
    if (door.wall === 'front') { push('door', door, along('back', door.at), WALL_H + FLOOR_H - 0.3, 1.6, 0.5); return; }
    const [sw, sh] = size('door');
    push('door', door, along(door.wall, door.at), WALL_H - sh / 2, sw, sh);
  });
  return { k, height, items, panels: [[0, d * k], [d * k, w * k], [(d + w) * k, d * k]] };
}

export function drawFlat(ctx, room, data, layout) {
  const { k, height, panels } = layout;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#120f1c'; ctx.fillRect(0, 0, ctx.canvas.width, height);
  panels.forEach(([x, w], i) => {
    const garage = room.style === 'garage';
    ctx.fillStyle = garage ? (i === 1 ? '#cfcac0' : '#bdb8ac') : i === 1 ? '#384360' : '#2f3852'; ctx.fillRect(x, 0, w, (WALL_H - 1.4) * k);
    ctx.fillStyle = garage ? '#4e6a78' : i === 1 ? '#563a27' : '#4a3222'; ctx.fillRect(x, (WALL_H - 1.4) * k, w, 1.4 * k);
  });
  ctx.fillStyle = room.style === 'garage' ? '#6e6c68' : '#6a4630'; ctx.fillRect(0, WALL_H * k, ctx.canvas.width, FLOOR_H * k);
  room.decor.forEach((o) => {
    const [sw, sh] = size(o.sprite), f = FURNITURE[o.sprite];
    const cx = room.d + (o.wall ? o.at : o.x) + room.w / 2;
    const bottom = (o.wall ? WALL_H : WALL_H + ((o.z + room.d / 2) / room.d) * FLOOR_H) - (o.y ? o.y - (o.wall ? sh / 2 : 0) : 0); // floor things: nearer stands lower; y lifts
    ctx.drawImage(makeSprite(f.w, f.h, (p, c) => f.draw(p, c, o.data)), (cx - sw / 2) * k, (bottom - sh) * k, sw * k, sh * k);
  });
  layout.items.forEach(({ kind, item, draw }) => {
    if (kind === 'door' && item.wall === 'front') { ctx.fillStyle = '#7a3b3b'; ctx.fillRect(draw.x, draw.y, draw.w, draw.h); return; }
    const sprite = kind === 'door' ? 'door' : item.sprite, f = FURNITURE[sprite];
    const sd = kind === 'door' ? { closed: !ROOMS[item.to].built, front: item.front } : spriteData(item, data);
    ctx.drawImage(makeSprite(f.w, f.h, (p, c) => f.draw(p, c, sd)), draw.x, draw.y, draw.w, draw.h);
  });
}
