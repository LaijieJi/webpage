import { test, expect } from 'vitest';
import { FURNITURE } from './furniture.js';
import { ITEMS } from './items.js';
import { recordPen } from '../test-utils.js';

const data = { books: 32, pins: [{ x: 10, y: 10 }], closed: true, image: null };
const inside = (boxes, w, h) => boxes.forEach(({ x, y, w: bw, h: bh }) => {
  expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0);
  expect(x + bw).toBeLessThanOrEqual(w); expect(y + bh).toBeLessThanOrEqual(h);
});

test.each(Object.entries(FURNITURE))('%s draws inside its box', (name, f) => {
  const { p, boxes } = recordPen();
  f.draw(p, { drawImage() {} }, data);
  expect(boxes().length).toBeGreaterThan(0);
  inside(boxes(), f.w, f.h);
});

test.each([{ closed: false }, { front: true }])('door %o draws inside its box too', (d) => {
  const { p, boxes } = recordPen();
  FURNITURE.door.draw(p, {}, d);
  inside(boxes(), FURNITURE.door.w, FURNITURE.door.h);
});

test('the front door is drawn differently from a doorway', () => {
  const n = (d) => { const { p, calls } = recordPen(); FURNITURE.door.draw(p, {}, d); return JSON.stringify(calls); };
  expect(n({ front: true })).not.toBe(n({ closed: false }));
});

test('shelf draws one spine per book, up to capacity', () => {
  const count = (n) => {
    const { p, boxes } = recordPen();
    FURNITURE.shelf.draw(p, {}, { books: n });
    return boxes().filter((b) => b.w >= 2 && b.w <= 4 && b.h >= 11 && b.h <= 17).length;
  };
  expect(count(10)).toBeLessThan(count(32));
});

test.each(ITEMS.map((i) => [i.id, i]))('%s icon draws inside 16×16', (id, item) => {
  const { p, boxes } = recordPen();
  item.icon.draw(p);
  inside(boxes(), 16, 16);
});

test('ipad says what is next on the reading list', () => {
  expect(ITEMS.find((i) => i.id === 'ipad').sub).toMatch(/Next up: The Master and Margarita/);
});

test('items open real routes or nothing', () => {
  expect(ITEMS.map((i) => i.opens)).toEqual([null, '/shelf', '/projects']);
});

test('the drone is the wooden one we built: its body is wood, not plastic', () => {
  const { p, calls } = recordPen();
  FURNITURE.droneShelf.draw(p);
  const body = calls.find(([k, x, y, w, h]) => k === 'box' && y < 22 && w >= 10); // the biggest piece above the board
  const [r, g, b] = body.at(-1).match(/\w\w/g).map((h) => parseInt(h, 16));
  expect(r).toBeGreaterThan(g); expect(g).toBeGreaterThan(b); expect(r - b).toBeGreaterThan(40); // a warm brown
});
