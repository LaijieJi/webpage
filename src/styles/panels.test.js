import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const rule = (src, sel) => (src.match(new RegExp(`\\n${sel.replace('.', '\\.')} \\{([^}]*)\\}`)) || [])[1] || '';

test('one frame for every panel', () => {
  expect(read('src/components/PanelFrame.vue')).toContain('min(1100px');
  expect(read('src/components/PanelFrame.vue')).not.toContain('panel--wide');
  expect(read('src/router.js')).not.toMatch(/wide:/);
  expect(read('src/App.vue')).not.toContain(':wide');
});

test('every panel opens with a label naming its place in the house', () => {
  for (const [view, label] of [['MeView', 'the nameplate'], ['ProjectsView', 'the desk'], ['BlogIndexView', 'the living room'], ['ShelfView', 'the living room'], ['PhotographyIndexView', 'the camera'], ['ContactView', 'the phone']]) {
    expect(read(`src/views/${view}.vue`), view).toContain(`class="page-label">${label}<`);
  }
});

test('a blog post is a page, not a catalogue card', () => {
  const v = read('src/views/BlogPostView.vue');
  for (const gone of ['post__card', 'post__stamp', 'post__lined', 'post__sheet', 'first-letter']) expect(v, gone).not.toContain(gone);
  expect(v).toContain('panel-cols');
});

test('no ruled notebook, no black chips, no polaroids', () => {
  const idx = read('src/views/BlogIndexView.vue'), ph = read('src/views/PhotographyIndexView.vue');
  expect(idx).not.toContain('repeating-linear-gradient');
  expect(idx).not.toContain('background: var(--panel-ink)');
  expect(rule(ph, '.print')).not.toMatch(/rotate|box-shadow/);
  expect(read('src/views/PhotographyPostView.vue')).toContain('panel-cols');
});

test('projects in two columns with plain tech; contact and /me use the side column', () => {
  const p = read('src/views/ProjectsView.vue');
  expect(p).toContain('grid-template-columns: repeat(2');
  expect(rule(p, '.proj__tech')).not.toContain('background');
  expect(read('src/views/ContactView.vue')).toContain('panel-cols');
  expect(read('src/views/MeView.vue')).toContain('panel-cols');
});
