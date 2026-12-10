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
