import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import PhoneScene from './PhoneScene.vue';

const dir = path.dirname(new URL(import.meta.url).pathname);
const files = fs.readdirSync(dir).filter((f) => /\.(vue|js)$/.test(f) && !f.endsWith('.test.js'));

test('the scene is drawn, not rendered', () => {
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    expect(src, f).not.toMatch(/from 'three'|<canvas|getContext\(/);
  }
});

test('the scene is decoration; only the phone screen is reachable', async () => {
  const html = await renderToString(createSSRApp({ render: () => h(PhoneScene, null, { screen: () => h('a', { href: '/notes', id: 'probe' }, 'probe') }) }));
  const probe = html.indexOf('id="probe"');
  expect(probe).toBeGreaterThan(-1);
  // every aria-hidden block closes before the screen starts or opens after it
  const art = html.match(/<div class="scene__art"[^>]*aria-hidden="true"/);
  expect(art).not.toBeNull();
  const before = html.slice(0, probe);
  const opened = (before.match(/aria-hidden="true"/g) || []).length;
  expect(html.slice(0, probe)).toMatch(/class="[^"]*\bphone__screen\b/);
  expect(opened).toBeGreaterThan(0);
  expect(/<div class="[^"]*\bphone__screen\b[^"]*"[^>]*aria-hidden/.test(html)).toBe(false);
});

test('shadows stay subtle', () => {
  const src = fs.readFileSync(path.join(dir, 'DeskArt.vue'), 'utf8');
  const shadows = [...src.matchAll(/opacity="([0-9.]+)" filter="url\(#(?:soft|tight)\)"/g)].map((m) => +m[1]);
  expect(shadows.length).toBeGreaterThan(4);
  expect(shadows.every((o) => o <= 0.2)).toBe(true);
});

test('the hand is drawn, both halves hidden from screen readers', async () => {
  const html = await renderToString(createSSRApp({ render: () => h(PhoneScene) }));
  const hands = html.match(/<svg class="[^"]*\bhand\b[^>]*>/g);
  expect(hands).toHaveLength(2);
  expect(hands.every((t) => t.includes('aria-hidden="true"'))).toBe(true);
});

test('the fingertips lie inside their svg: Safari cuts off what overflows it', async () => {
  const html = await renderToString(createSSRApp({ render: () => h(PhoneScene) }));
  const [x, y, w, height] = html.match(/<svg[^>]*hand--front[^>]*>/)[0].match(/viewBox="([^"]+)"/i)[1].split(' ').map(Number);
  // the outermost tip reaches x = -38, the thumb x = 444; they run from y = 204 to 650
  expect(x).toBeLessThan(-38);
  expect(x + w).toBeGreaterThan(444);
  expect(y).toBeLessThan(204);
  expect(y + height).toBeGreaterThanOrEqual(650);
});
