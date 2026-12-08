import { test, expect } from 'vitest';
import fs from 'node:fs';
import { ROOMS, START } from './rooms.js';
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

test('only the three phase-1 rooms are built', () => {
  expect(Object.values(ROOMS).filter((r) => r.built).map((r) => r.id).sort()).toEqual(['entrance', 'living', 'study']);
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
