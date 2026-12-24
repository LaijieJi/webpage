import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const rule = (src, sel) => (src.match(new RegExp(`\\n${sel.replace('.', '\\.')} \\{([^}]*)\\}`)) || [])[1] || '';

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

test('projects in two columns with plain tech; /me uses the side column; /contact is the phone card put down', () => {
  const p = read('src/views/ProjectsView.vue');
  expect(p).toContain('grid-template-columns: repeat(2');
  expect(rule(p, '.proj__tech')).not.toContain('background');
  expect(read('src/views/ContactView.vue')).toMatch(/class="contact__avatar"[\s\S]*class="contact__mail"/);
  expect(read('src/views/MeView.vue')).toContain('panel-cols');
});
