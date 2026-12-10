import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

test('no pixel font in the interface: pixel art is the world\'s, not the UI\'s', () => {
  const files = ['index.html', ...walk('src').filter((f) => /\.(vue|css)$/.test(f))];
  expect(files.filter((f) => read(f).includes('Silkscreen'))).toEqual([]);
});

test('the house interface is paper: only the walk fade stays dark', () => {
  const dark = [];
  for (const f of ['src/components/house/HouseStage.vue', 'src/components/house/HouseIndex.vue', 'src/components/house/BagInventory.vue']) {
    const css = read(f).split('<style')[1] || '';
    for (const rule of css.split('}')) {
      const [sel, body = ''] = rule.split('{');
      if (/background:\s*(var\(--frame|rgb\(18 14 30)/.test(body) && !/(\.via|\.stage)\s*$/.test(sel.trim())) dark.push(`${path.basename(f)} ${sel.trim()}`);
    }
  }
  expect(dark).toEqual([]);
});

const ui = ['src/components/house/HouseStage.vue', 'src/components/house/HouseIndex.vue', 'src/components/house/BagInventory.vue', 'src/views/HomeView.vue', 'src/components/PanelFrame.vue'];

test('everything you press answers the press', () => {
  const css = read('src/styles/main.css');
  for (const sel of ['.bagbtn', '.index__summary', '.bag__use', '.slot', '.panel__close']) expect(css, sel).toMatch(new RegExp(`\\${sel}[^{]*:active[^{]*\\{[^}]*scale\\(0\\.97\\)`));
});

test('hover effects only where there is a mouse: a tap must not leave them stuck', () => {
  const loose = [];
  for (const f of ui) {
    const css = read(f).split('<style')[1] || '';
    let depth = 0, inHover = false;
    for (const line of css.split('\n')) {
      if (/@media[^{]*\(hover: hover\)/.test(line)) inHover = true;
      if (line.includes(':hover') && !inHover) loose.push(`${path.basename(f)}: ${line.trim()}`);
      depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      if (depth === 0) inHover = false;
    }
  }
  expect(loose).toEqual([]);
});
