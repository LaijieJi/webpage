import { test, expect } from 'vitest';
import { ROOMS } from './rooms.js';
import { inputDir, shouldHandleKey, blocked, move, nearest, interactPoint, facingFor } from './walk.js';

const stage = { tagName: 'DIV', isContentEditable: false, closest: () => null };
const ui = (o = {}) => ({ panelOpen: false, bagOpen: false, indexOpen: false, ...o });

test('WASD and arrows map to directions', () => {
  expect(inputDir(new Set(['KeyW']))).toEqual({ x: 0, z: -1 });
  expect(inputDir(new Set(['ArrowRight', 'KeyS']))).toEqual({ x: 1, z: 1 });
  expect(inputDir(new Set(['KeyA', 'KeyD']))).toEqual({ x: 0, z: 0 });
});

test('keys are ignored while a panel is open, except Escape', () => {
  expect(shouldHandleKey({ code: 'KeyW', key: 'w', target: stage }, ui({ panelOpen: true }))).toBe(null);
  expect(shouldHandleKey({ code: 'Escape', key: 'Escape', target: stage }, ui({ panelOpen: true }))).toBe('close');
});

test('keys typed into a field never move the character', () => {
  const field = { tagName: 'INPUT', isContentEditable: false, closest: () => null };
  expect(shouldHandleKey({ code: 'KeyD', key: 'd', target: field }, ui())).toBe(null);
});

test('modifier shortcuts are left to the browser', () => {
  expect(shouldHandleKey({ code: 'KeyW', key: 'w', metaKey: true, target: stage }, ui())).toBe(null);
});

test('house keys map to actions', () => {
  expect(shouldHandleKey({ code: 'KeyD', key: 'd', target: stage }, ui())).toBe('move');
  expect(shouldHandleKey({ code: 'KeyE', key: 'e', target: stage }, ui())).toBe('interact');
  expect(shouldHandleKey({ code: 'KeyI', key: 'i', target: stage }, ui())).toBe('bag');
  expect(shouldHandleKey({ code: 'KeyM', key: 'm', target: stage }, ui())).toBe('index');
  expect(shouldHandleKey({ code: 'Escape', key: 'Escape', target: stage }, ui({ bagOpen: true }))).toBe('close');
});

test('Enter on a link is the link’s, not the house’s', () => {
  const link = { tagName: 'A', isContentEditable: false, closest: () => null };
  expect(shouldHandleKey({ code: 'Enter', key: 'Enter', target: link }, ui())).toBe(null);
});

test('while the bag is open, walking keys do not walk', () => {
  expect(shouldHandleKey({ code: 'KeyW', key: 'w', target: stage }, ui({ bagOpen: true }))).toBe(null);
});

test('walls and furniture block, free floor does not', () => {
  const r = ROOMS.living, s = r.objects.find((o) => o.id === 'shelf');
  expect(blocked(r, s.x, s.z)).toBe(true);
  expect(blocked(r, -r.w / 2 + 0.1, 0)).toBe(true);
  expect(blocked(r, 0, 1)).toBe(false);
});

test('move slides along a wall instead of stopping', () => {
  const r = ROOMS.living; // its left wall is clear of furniture
  const p = move(r, { x: -r.w / 2 + 0.55, z: 0 }, { x: -1, z: 1 }, 0.1);
  expect(p.z).toBeGreaterThan(0);
  expect(p.x).toBeCloseTo(-r.w / 2 + 0.55);
});

test('move normalises diagonals', () => {
  const p = move(ROOMS.entrance, { x: 0, z: 0 }, { x: 1, z: 1 }, 0.1, 1);
  expect(Math.hypot(p.x, p.z)).toBeCloseTo(0.1);
});

test('nearest finds the object you stand in front of', () => {
  const r = ROOMS.living, s = r.objects.find((o) => o.id === 'shelf');
  expect(nearest(r, interactPoint(r, s)).id).toBe('shelf');
  expect(nearest(r, { x: -3, z: 1 }, 0.3)).toBe(null);
});

test('doors can be reached and say where they go', () => {
  const r = ROOMS.entrance, d = r.doors.find((x) => x.to === 'living');
  const n = nearest(r, interactPoint(r, d));
  expect(n.kind).toBe('door');
  expect(n.to).toBe('living');
});

test('facing follows the dominant axis and keeps the last view at rest', () => {
  expect(facingFor(-1, 0.2, { view: 'front', flip: false })).toEqual({ view: 'side', flip: true });
  expect(facingFor(0, -1, { view: 'front', flip: false }).view).toBe('back');
  expect(facingFor(0, 0, { view: 'back', flip: false })).toEqual({ view: 'back', flip: false });
});

test('Enter on the Index summary opens it instead of walking', () => {
  expect(shouldHandleKey({ code: 'Enter', target: { tagName: 'SUMMARY' } }, {})).toBe(null);
});
