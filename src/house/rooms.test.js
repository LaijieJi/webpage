import { test, expect } from 'vitest';
import fs from 'node:fs';
import { ROOMS, START, WALL_H } from './rooms.js';
import { blocked } from './walk.js';
import { FURNITURE } from './sprites/furniture.js';

const statics = ['/', '/me', '/contact', '/projects', '/blog', '/shelf', '/photography'];
const exists = (r) => statics.includes(r)
  || (r.startsWith('/blog/') && fs.existsSync(`src/posts/${r.slice(6)}.md`))
  || (r.startsWith('/photography/') && fs.existsSync(`src/photography/${r.slice(13)}.md`));
const objects = Object.values(ROOMS).flatMap((r) => r.objects);

test('every object opens a real route', () => {
  objects.filter((o) => o.opens).forEach((o) => expect(exists(o.opens), o.opens).toBe(true));
});

test('every object uses a sprite that exists, and says something', () => {
  objects.forEach((o) => {
    expect(FURNITURE).toHaveProperty(o.sprite);
    expect(o.name.length).toBeGreaterThan(0);
    expect(Boolean(o.opens || o.note), o.id).toBe(true);
  });
});

test('doors pair up both ways', () => {
  Object.values(ROOMS).forEach((r) => r.doors.forEach((d) => expect(ROOMS[d.to].doors.some((b) => b.to === r.id)).toBe(true)));
});

test('object ids are unique and the start spot is free', () => {
  const ids = objects.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(blocked(ROOMS.entrance, START.x, START.z)).toBe(false);
});

test('the phase-1 rooms and the bedroom are built', () => {
  expect(Object.values(ROOMS).filter((r) => r.built).map((r) => r.id).sort()).toEqual(['bedroom', 'entrance', 'living', 'study']);
});

test('floor objects stand inside their room', () => {
  Object.values(ROOMS).forEach((r) => r.objects.filter((o) => !o.wall).forEach((o) => {
    expect(Math.abs(o.x) + o.block[0] / 2).toBeLessThanOrEqual(r.w / 2);
    expect(Math.abs(o.z) + o.block[1] / 2).toBeLessThanOrEqual(r.d / 2);
  }));
});

test('the entrance has a phone, standing on the console, that opens the contact card', () => {
  const phone = ROOMS.entrance.objects.find((o) => o.id === 'phone');
  expect(phone.opens).toBe('/contact');
  expect(phone.y).toBeGreaterThan(0);
});

test('the camera sits in the bedroom, on the Kallax, and opens the photographs', () => {
  const cam = ROOMS.bedroom.objects.find((o) => o.id === 'camera');
  expect(cam).toMatchObject({ sprite: 'kallax', opens: '/photography' });
  expect(ROOMS.entrance.objects.some((o) => o.id === 'camera')).toBe(false);
});

test('furniture you cannot use still stands in the way', () => {
  const table = ROOMS.entrance.decor.find((o) => o.sprite === 'console');
  expect(blocked(ROOMS.entrance, table.x, table.z)).toBe(true);
  const bed = ROOMS.bedroom.decor.find((o) => o.sprite === 'bed');
  expect(blocked(ROOMS.bedroom, bed.x, bed.z)).toBe(true);
});

test('floor furniture uses sprites that exist and stands inside its room', () => {
  Object.values(ROOMS).forEach((r) => r.decor.filter((o) => !o.wall).forEach((o) => {
    expect(FURNITURE).toHaveProperty(o.sprite);
    expect(Math.abs(o.x) + o.block[0] / 2).toBeLessThanOrEqual(r.w / 2);
    expect(Math.abs(o.z) + o.block[1] / 2).toBeLessThanOrEqual(r.d / 2);
  }));
});

test('the bed lies on the floor: a long low block drawn from above, its headboard on the wall', () => {
  const bed = ROOMS.bedroom.decor.find((o) => o.sprite === 'bed');
  const [w, h, d] = bed.blocks[0].size;
  expect(h).toBeLessThan(0.7);
  expect(d).toBeGreaterThanOrEqual(2.6);
  [bed.blocks[0].top, bed.blocks[0].side].forEach((s) => expect(FURNITURE).toHaveProperty(s));
  expect(ROOMS.bedroom.decor.some((o) => o.sprite === 'headboard' && o.wall === 'back' && o.at === bed.x)).toBe(true);
});

test('bedroom: Kallax and desk on the left, the bed, then the nightstand against it with the paper lamp', () => {
  const all = [...ROOMS.bedroom.objects, ...ROOMS.bedroom.decor];
  const find = (sprite) => all.find((o) => o.sprite === sprite);
  const kallax = find('kallax'), desk = find('bedroomDesk'), bed = find('bed'), stand = find('nightstand');
  expect(kallax.x).toBeLessThan(desk.x);
  expect(desk.x + desk.block[0] / 2).toBeLessThan(bed.x - bed.block[0] / 2);
  expect(stand.x - stand.block[0] / 2 - (bed.x + bed.block[0] / 2)).toBeLessThan(0.15);
  expect(ROOMS.bedroom.lampGlow[0]).toBe(stand.x); // the paper lamp is the room's light
});

test('the armchair has depth: blocks, not a flat card', () => {
  expect(ROOMS.living.objects.find((o) => o.id === 'armchair').blocks.length).toBeGreaterThan(1);
});

test('every block stays inside the footprint of the thing it builds', () => {
  Object.values(ROOMS).flatMap((r) => [...r.objects, ...r.decor]).filter((o) => o.blocks).forEach((o) => o.blocks.forEach(({ size: [w, , d], at: [dx, , dz] }) => {
    expect(Math.abs(dx) + w / 2).toBeLessThanOrEqual(o.block[0] / 2 + 1e-9);
    expect(Math.abs(dz) + d / 2).toBeLessThanOrEqual(o.block[1] / 2 + 1e-9);
  }));
});

test('the walls are a house\'s height: about one and a half doors', () => {
  const door = FURNITURE.door.h / 24;
  expect(WALL_H / door).toBeGreaterThan(1.3);
  expect(WALL_H / door).toBeLessThan(1.7);
});

test('everything on a wall fits under the ceiling, windows included', () => {
  Object.values(ROOMS).forEach((r) => {
    [...r.objects, ...r.decor].filter((o) => o.wall && o.y).forEach((o) => expect(o.y + FURNITURE[o.sprite].h / 48, o.id || o.sprite).toBeLessThanOrEqual(WALL_H - 0.15));
    [...r.objects, ...r.decor].filter((o) => !o.wall).forEach((o) => expect(FURNITURE[o.sprite].h / 24 + (o.y || 0), o.id || o.sprite).toBeLessThanOrEqual(WALL_H));
    if (r.window) expect(r.window.y + 0.75 + 0.12).toBeLessThanOrEqual(WALL_H);
  });
});

test('every lamp you can see the light of is drawn: each built room shows its bulb', () => {
  Object.values(ROOMS).filter((r) => r.built).forEach((r) => expect(r.lampGlow, r.id).toHaveLength(3));
  const lit = (id, sprite) => [...ROOMS[id].objects, ...ROOMS[id].decor].find((o) => o.sprite === sprite);
  expect(lit('entrance', 'sconce').at).toBe(ROOMS.entrance.lampGlow[0]);
  expect(lit('living', 'floorLamp').x).toBe(ROOMS.living.lampGlow[0]);
});
