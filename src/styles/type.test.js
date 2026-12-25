import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

test('no pixel font anywhere', () => {
  const files = ['index.html', ...walk('src').filter((f) => /\.(vue|css)$/.test(f))];
  expect(files.filter((f) => read(f).includes('Silkscreen'))).toEqual([]);
});

// every component and view: hover only with a mouse
const ui = walk('src').filter((f) => f.endsWith('.vue'));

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

test('the new type: Literata to read, Schibsted Grotesk for the rest', () => {
  const css = read('src/styles/fonts.css'), html = read('index.html');
  expect(css).toContain("'Literata'");
  expect(css).toContain("'Schibsted Grotesk'");
  // from this site, and every file is there
  expect(html + css).not.toMatch(/fonts\.(googleapis|gstatic)/);
  for (const [, file] of (html + css).matchAll(/(\/fonts\/[\w-]+\.woff2)/g)) expect(exists(`public${file}`), file).toBe(true);
  const files = ['index.html', ...walk('src').filter((f) => /\.(vue|css|js)$/.test(f) && !f.endsWith('.test.js'))];
  expect(files.filter((f) => /Newsreader|Spline Sans Mono|Spline\+Sans\+Mono/.test(read(f)))).toEqual([]);
});

test('the palette: the Great Wave and the Herzogstand', () => {
  const css = read('src/styles/main.css');
  for (const [k, v] of Object.entries({ navy: '#213a6b', teal: '#6fb1a6', foam: '#f1ead8', wall: '#efe1c2', desk: '#47474c', haze: '#8fa9c9', ink: '#1d2333' })) {
    expect(css, k).toMatch(new RegExp(`--${k}:\\s*${v};`, 'i'));
  }
});
