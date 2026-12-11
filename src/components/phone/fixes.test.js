import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const rule = (src, sel) => (src.match(new RegExp(`\\n${sel.replace(/[.*]/g, '\\$&')} \\{([^}]*)\\}`)) || [])[1];

test('the /me timeline follows the window scroll, not a panel that is gone', () => {
  const v = read('src/components/panels/LifeRoute.vue');
  expect(v).not.toContain('data-panel');
  expect(v).toMatch(/window\.addEventListener\('scroll'|addEventListener\('scroll'[^)]*\)/);
  expect(v).toContain("window.addEventListener('scroll'");
});

test('the whole card opens it, photo included', () => {
  const v = read('src/components/phone/AppFeed.vue');
  expect(rule(v, '.card__text') || '').not.toContain('position');
});

test('focus is visible on the light Notes feed too', () => {
  const v = read('src/components/phone/AppFeed.vue');
  expect(v).toMatch(/\.feed--notes \{[^}]*--focus: var\(--navy\)/);
  expect(v).not.toMatch(/outline: 2px solid var\(--teal\)/);
});

test('every place on /me can be linked to', () => {
  const v = read('src/components/panels/LifeRoute.vue');
  expect(v).toMatch(/:id="`place-\$\{c\.year\}`"/);
});

test('reduced motion: the page only fades in', () => {
  const r = read('src/phone/runner.js');
  expect(r).toMatch(/reduced \? \[\{ opacity: 0 \}, \{ opacity: 1 \}\]/);
});

test('the reading page is not an article around articles', () => {
  expect(read('src/components/ReadingLayout.vue')).not.toContain('<article');
});

test('the home keeps its h1 for screen readers while an app is open on a phone', () => {
  const v = read('src/views/HomeView.vue');
  expect(v).not.toMatch(/\.site-line--app \{\s*display: none/);
});

test('the house is gone from the code too', () => {
  expect(read('src/data/photoMedia.js')).not.toMatch(/coords|house/);
  expect(read('src/data/media.js')).not.toMatch(/small:|house/);
  expect(read('src/components/phone/PhoneScene.vue')).not.toMatch(/scene--desk|defineProps\(\{ focus/);
  expect(read('src/components/panels/LifeRoute.vue')).not.toMatch(/panel/);
});

test('opening a feed moves focus only for someone on the keyboard (no ring after a reload or a click)', () => {
  const v = read('src/components/phone/AppFeed.vue');
  expect(v).toMatch(/if \(!usingKeyboard\(\)\) return;/);
});

test("a feed's last screen wears its own app's colours, so the bar over it matches", () => {
  const v = read('src/components/phone/AppFeed.vue');
  expect(rule(v, '.feed__end') || '').not.toMatch(/background|color:/);
  // the way out is the solid pill (main.css), solid in the app's own ink
  expect(v).toMatch(/class="feed__end-out pill pill--solid"/);
  expect(rule(v, '.feed') || '').toMatch(/--pill: var\(--fg\)/);
});
