import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));

test('the house is gone', () => {
  expect(exists('src/house')).toBe(false);
  expect(exists('src/components/house')).toBe(false);
  expect(read('package.json')).not.toContain('"three"');
  expect(read('src/App.vue')).not.toContain('HouseStage');
  expect(read('src/App.vue')).not.toContain('PanelFrame');
});

test('every page but the home reads inside one layout', () => {
  expect(read('src/App.vue')).toContain('ReadingLayout');
});
