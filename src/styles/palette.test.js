import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(f), 'utf8');
// the interface, not the illustrations (desk, hand, places draw in their own colours)
const UI = [
  'src/styles/main.css',
  ...fs.readdirSync('src/views').filter((f) => f.endsWith('.vue')).map((f) => `src/views/${f}`),
  'src/components/ReadingLayout.vue', 'src/components/NotFound.vue', 'src/components/EntryEnd.vue',
  'src/components/panels/LifeRoute.vue', 'src/components/panels/ShelfSpines.vue',
  ...['AppFeed', 'BooksShelf', 'ContactScreen', 'HomeScreen', 'TripWidget', 'WeatherWidget'].map((n) => `src/components/phone/${n}.vue`)
];

test('one accent: navy on paper, sky on night; no teal text, no second label colour', () => {
  for (const f of UI) {
    const src = read(f);
    expect(src, f).not.toMatch(/accent2/);
    expect(src, f).not.toMatch(/(^|[^-])color:\s*var\(--teal\)/m);
    expect(src, f).not.toMatch(/#2a6b62/i);
  }
});

test('every dark app shares one ground and one accent', () => {
  const feed = read('src/components/phone/AppFeed.vue');
  expect(feed).toMatch(/--bg: var\(--night\)/);
  expect(feed).toMatch(/--kick: var\(--sky\)/);
  // only Notes (paper) sets its own; the dark apps don't
  expect(feed.match(/\.feed--\w+ \{[^}]*--bg:/g)).toEqual(['.feed--notes { --bg:']);
});
