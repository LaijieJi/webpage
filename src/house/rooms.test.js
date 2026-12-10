import { test, expect } from 'vitest';
import fs from 'node:fs';
import { ROOMS, START, WALL_H, actionFor, doorLabel } from './rooms.js';
import { blocked } from './walk.js';
import { FURNITURE } from './sprites/furniture.js';

const statics = ['/', '/me', '/contact', '/projects', '/blog', '/shelf', '/photography'];
const exists = (r) => statics.includes(r)
  || (r.startsWith('/blog/') && fs.existsSync(`src/posts/${r.slice(6)}.md`))
  || (r.startsWith('/photography/') && fs.existsSync(`src/photography/${r.slice(13)}.md`));
const objects = Object.values(ROOMS).flatMap((r) => r.objects);

test('every object opens a real route, and every note links to one', () => {
  objects.filter((o) => o.opens).forEach((o) => expect(exists(o.opens), o.opens).toBe(true));
  objects.filter((o) => o.link).forEach((o) => expect(exists(o.link.to.split('#')[0]), o.link.to).toBe(true));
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

test('the built rooms: entrance, living room, kitchen, bedroom, garage; no study', () => {
  expect(ROOMS.study).toBeUndefined();
  expect(Object.values(ROOMS).filter((r) => r.built).map((r) => r.id).sort()).toEqual(['bedroom', 'entrance', 'garage', 'kitchen', 'living']);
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
  Object.values(ROOMS).forEach((r) => r.decor.filter((o) => !o.wall && o.block).forEach((o) => {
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

test('the kitchen: its door in the front wall, the counter along the back, five memories on it', () => {
  const k = ROOMS.kitchen;
  expect(k.doors).toEqual([expect.objectContaining({ to: 'living', wall: 'front' })]);
  expect(k.window.view).toBe('gallery');
  const counter = k.decor.find((o) => o.sprite === 'counterFront');
  const food = k.objects.map((o) => o.id);
  expect(food).toEqual(['rice', 'steamer', 'trieste', 'bao', 'krapfen']);
  k.objects.forEach((o) => {
    expect(o.note.length, o.id).toBeGreaterThan(10);
    expect(o.y).toBe(counter.blocks[0].size[1]); // standing on the counter
    expect(o.x - o.block[0] / 2).toBeGreaterThanOrEqual(counter.x - counter.block[0] / 2);
  });
  expect(k.objects.find((o) => o.id === 'trieste').link.to).toBe('/photography/trieste');
  expect(k.objects.find((o) => o.id === 'krapfen').link.to).toBe('/photography/vienna-schneeberg');
});

test('a hanging lamp stands in no one\'s way', () => {
  const lamp = ROOMS.kitchen.decor.find((o) => o.sprite === 'pendant');
  expect(blocked(ROOMS.kitchen, lamp.x, lamp.z)).toBe(false);
});

test('the bedroom is also the study: the desk opens the projects, the notes and the drone hang on its wall', () => {
  const things = Object.fromEntries(ROOMS.bedroom.objects.map((o) => [o.id, o]));
  expect(things.desk).toMatchObject({ sprite: 'bedroomDesk', opens: '/projects' });
  expect(things.notes).toMatchObject({ wall: 'right' });
  expect(things.drone).toMatchObject({ wall: 'right' });
  expect(Math.abs(things.notes.at - things.drone.at)).toBeGreaterThan((FURNITURE.notesBoard.w + FURNITURE.droneShelf.w) / 48);
});

test('a memory with a link: the first use shows the note, the second (while it shows) opens the link', () => {
  const plate = ROOMS.kitchen.objects.find((o) => o.id === 'trieste');
  const first = actionFor(plate, null);
  expect(first.show).toMatchObject({ id: 'trieste', name: plate.name, sub: plate.note, more: `E again: ${plate.link.label}` });
  expect(actionFor(plate, 'trieste')).toEqual({ open: '/photography/trieste' });
  expect(actionFor(plate, 'rice').show).toBeTruthy();
  expect(actionFor({ id: 'shelf', opens: '/shelf' }, null)).toEqual({ open: '/shelf' });
  const chair = ROOMS.living.objects.find((o) => o.id === 'armchair');
  expect(actionFor(chair, 'armchair').show).toMatchObject({ sub: chair.note });
});

test('the kitchen and the living room are a flat\'s size, not a hall\'s', () => {
  expect(ROOMS.kitchen.w * ROOMS.kitchen.d).toBeLessThanOrEqual(7.5 * 5.5);
  expect(ROOMS.living.w * ROOMS.living.d).toBeLessThanOrEqual(10 * 7.5);
  for (const id of ['kitchen', 'living']) {
    const r = ROOMS[id];
    r.doors.filter((d) => d.wall === 'left' || d.wall === 'right').forEach((d) => expect(Math.abs(d.at) + 0.7).toBeLessThanOrEqual(r.d / 2));
    [...r.objects, ...r.decor].filter((o) => o.wall).forEach((o) => expect(Math.abs(o.at) + FURNITURE[o.sprite].w / 48, o.id || o.sprite).toBeLessThanOrEqual((o.wall === 'back' ? r.w : r.d) / 2));
    if (r.window) expect(Math.abs(r.window.at) + 1.05).toBeLessThanOrEqual(r.w / 2);
  }
});

test('the garage is five minutes away: out of the front door, and back through its own', () => {
  const out = ROOMS.entrance.doors.find((d) => d.to === 'garage');
  expect(out).toMatchObject({ wall: 'back', front: true });
  expect(out.via).toMatch(/five minutes/i);
  expect(ROOMS.entrance.doors.some((d) => d.wall === 'left')).toBe(false); // in a flat that would be the neighbours'
  const home = ROOMS.garage.doors.find((d) => d.to === 'entrance');
  expect(home.via).toMatch(/five minutes/i);
  expect(doorLabel(out)).toEqual({ name: 'Out', sub: 'the garage, five minutes away' });
  expect(doorLabel(home).name).toBe('Home');
  expect(doorLabel(ROOMS.living.doors.find((d) => d.to === 'kitchen'))).toEqual({ name: 'To the kitchen', sub: 'Kitchen' });
});

test('the nameplate hangs beside the front door, clear of it and of the map', () => {
  const door = ROOMS.entrance.doors.find((d) => d.to === 'garage');
  const plate = ROOMS.entrance.objects.find((o) => o.id === 'nameplate'), map = ROOMS.entrance.objects.find((o) => o.id === 'map');
  expect(Math.abs(plate.at - door.at)).toBeGreaterThan((FURNITURE.door.w + FURNITURE.nameplate.w) / 48);
  expect(Math.abs(plate.at - map.at)).toBeGreaterThan((FURNITURE.mapBoard.w + FURNITURE.nameplate.w) / 48);
});

test('in the garage: the MX-5, built with depth, opening its post; an underground room under strip lights', () => {
  const car = ROOMS.garage.objects.find((o) => o.id === 'mx5');
  expect(car.opens).toBe('/blog/a-miata-of-my-own');
  expect(car.blocks.length).toBeGreaterThanOrEqual(6); // body, cabin, four wheels
  expect(ROOMS.garage).toMatchObject({ underground: true, style: 'garage' });
  expect(ROOMS.garage.window).toBeUndefined();
  expect(ROOMS.garage.lampGlow).toHaveLength(3);
});

test('what hangs on a side wall has its real thickness, so it reads at a glance; a shelf sticks out more than a frame', () => {
  const side = Object.values(ROOMS).flatMap((r) => r.objects.filter((o) => o.wall === 'left' || o.wall === 'right'));
  expect(side.map((o) => o.id).sort()).toEqual(['drone', 'notes', 'prague', 'swords']);
  side.forEach((o) => expect(o.depth, o.id).toBeGreaterThanOrEqual(0.04));
  side.filter((o) => o.id !== 'drone').forEach((o) => expect(o.depth, o.id).toBeLessThanOrEqual(0.12));
  const drone = side.find((o) => o.id === 'drone');
  expect(drone.depth).toBeGreaterThan(0.2);
  expect(drone.depth).toBeLessThanOrEqual(0.4);
});

test('the football lives in the built-in closet, flush with the back wall, just left of the front door', () => {
  const r = ROOMS.entrance, closet = r.objects.find((o) => o.id === 'closet'), door = r.doors.find((d) => d.front);
  expect(closet.note).toMatch(/football/i);
  expect(closet).toMatchObject({ wall: 'back', sprite: 'closetFront' });
  expect(closet.blocks).toBeUndefined(); // built in: nothing sticks out
  const half = (o, w) => w / 48, cw = FURNITURE.closetFront.w;
  expect(closet.at - half(closet, cw)).toBeGreaterThanOrEqual(-r.w / 2);
  expect(closet.at).toBeLessThan(door.at);
  expect(door.at - closet.at).toBeLessThan((cw + FURNITURE.door.w) / 48 + 0.4); // right beside it
  // nothing else on the back wall overlaps another
  const spans = [...r.objects.filter((o) => o.wall === 'back'), ...r.doors.filter((d) => d.wall === 'back').map((d) => ({ ...d, sprite: 'door' })), ...r.decor.filter((o) => o.sprite === 'console')]
    .map((o) => [(o.at ?? o.x) - FURNITURE[o.sprite].w / 48, (o.at ?? o.x) + FURNITURE[o.sprite].w / 48, o.id || o.sprite]).sort((a, b) => a[0] - b[0]);
  spans.slice(1).forEach((s, i) => expect(s[0], `${spans[i][2]} / ${s[2]}`).toBeGreaterThanOrEqual(spans[i][1]));
});

test('the console and its phone, the Kallax and the desk are built with depth, inside their footprints', () => {
  const ent = ROOMS.entrance, bed = ROOMS.bedroom;
  const table = ent.decor.find((o) => o.sprite === 'console'), phone = ent.objects.find((o) => o.id === 'phone');
  const kallax = bed.objects.find((o) => o.id === 'camera'), desk = bed.objects.find((o) => o.id === 'desk');
  [[table, 5], [phone, 2], [kallax, 3], [desk, 6]].forEach(([o, n]) => {
    expect(o.blocks?.length, o.sprite).toBeGreaterThanOrEqual(n);
    o.blocks.forEach(({ size: [w, , d], at: [x, , z] }) => {
      expect(Math.abs(x) + w / 2, o.sprite).toBeLessThanOrEqual(o.block[0] / 2 + 0.01);
      expect(Math.abs(z) + d / 2, o.sprite).toBeLessThanOrEqual(o.block[1] / 2 + 0.01);
    });
  });
  const top = Math.max(...table.blocks.map(({ size, at }) => at[1] + size[1]));
  expect(phone.y).toBeCloseTo(top); // standing on the table, not floating in or above it
});

test('a lamp glow stays inside its room, and the bedroom light sits by its bulb', () => {
  Object.values(ROOMS).filter((r) => r.built && r.lampGlow).forEach((r) => expect(r.lampGlow[1] + 0.45, r.id).toBeLessThanOrEqual(WALL_H));
  const { lamp, lampGlow } = ROOMS.bedroom;
  expect(Math.hypot(...lamp.map((v, i) => v - lampGlow[i]))).toBeLessThan(1.2);
});
