import { test, expect } from 'vitest';
import { putDown, pickUp, total, stage, begin, end, onRoute } from './timeline.js';

const names = (steps) => steps.map((s) => s.name);

test('the first put-down is under 1.5 s with a pause on the desk', () => {
  const steps = putDown({ repeat: false, reduced: false });
  expect(names(steps)).toEqual(['screen-off', 'lower', 'focus', 'hold', 'lean', 'page-in']);
  expect(total(steps)).toBeLessThanOrEqual(1500);
  expect(steps.find((s) => s.name === 'hold').ms).toBeGreaterThanOrEqual(250);
});

test('repeats are quicker and skip the pause', () => {
  const first = total(putDown({ repeat: false, reduced: false }));
  const again = putDown({ repeat: true, reduced: false });
  expect(total(again)).toBeLessThanOrEqual(first * 0.8);
  expect(names(again)).not.toContain('hold');
});

// the lean into the laptop is the point of it: the page must not cover it
// before it has mostly happened, the first time or any other
test.each([false, true])('the page comes in once the lean has mostly happened (repeat: %s)', (repeat) => {
  const steps = putDown({ repeat, reduced: false });
  const lean = steps.find((s) => s.name === 'lean'), page = steps.find((s) => s.name === 'page-in');
  expect(page.at).toBeGreaterThanOrEqual(lean.at + lean.ms * 0.6);
  expect(lean.ms).toBeGreaterThanOrEqual(300);
});

test('picking up is quicker', () => {
  const steps = pickUp({ reduced: false });
  expect(names(steps)).toEqual(['page-out', 'lean-back', 'raise', 'screen-on']);
  expect(total(steps)).toBeGreaterThanOrEqual(450);
  expect(total(steps)).toBeLessThanOrEqual(700);
});

test('reduced motion is one short fade', () => {
  expect(putDown({ repeat: false, reduced: true })).toEqual([{ name: 'page-in', at: 0, ms: 200 }]);
  const up = pickUp({ reduced: true });
  expect(up).toHaveLength(1);
  expect(up[0].ms).toBeLessThanOrEqual(200);
});

test('one transition at a time', () => {
  end();
  expect(begin('down')).toBeTruthy();
  expect(stage.mode).toBe('down');
  expect(begin('up')).toBe(0);
  end();
  expect(begin('up')).toBeTruthy();
  end();
});

test('a route change ends a transition left half way, but not its own', () => {
  end();
  begin('down');
  stage.expect = '/books/book-to-live';
  onRoute('/books/book-to-live');
  expect(stage.mode).toBe('down');
  onRoute('/');
  expect(stage.mode).toBe('idle');
});

test('a transition knows when it has been overtaken', async () => {
  const { alive } = await import('./timeline.js');
  end();
  const first = begin('down');
  expect(first).toBeTruthy();
  expect(alive(first)).toBe(true);
  stage.expect = '/notes/x';
  onRoute('/'); // Back pressed half way
  expect(alive(first)).toBe(false);
  const second = begin('down');
  expect(second).toBeTruthy();
  expect(second).not.toBe(first);
  expect(alive(first)).toBe(false);
  end(first); // the overtaken one finishing late must not end the new one
  expect(stage.mode).toBe('down');
  end(second);
  expect(stage.mode).toBe('idle');
});
