// After a build: every prerendered page carries its text and its tags, so the
// site reads without JavaScript and search engines see each page whole.
// Run with `npm run check`.
import fs from 'node:fs';
import path from 'node:path';

const slugs = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
const posts = slugs('src/posts');
const isBook = (s) => /^book:/m.test(fs.readFileSync(`src/posts/${s}.md`, 'utf8'));
const postRoutes = posts.map((s) => `/${isBook(s) ? 'books' : 'notes'}/${s}`);
const routes = ['/', '/home', '/me', '/contact', '/builds', '/books', '/notes', '/trips', ...postRoutes, ...slugs('src/photography').map((s) => `/trips/${s}`)];

// curly and straight quotes count as the same (the markdown is set with smart quotes)
const quotes = (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

// the page as plain text: tags out, entities decoded, whitespace collapsed
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');

// the first paragraph of a post's markdown, without its markup
function firstParagraph(slug) {
  const body = fs.readFileSync(`src/posts/${slug}.md`, 'utf8').replace(/^---[\s\S]*?\n---\n/, '');
  const para = body.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|<|import |!\[|>|---|:::)/.test(p)) || '';
  return para.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').slice(0, 40);
}

const failures = [];
for (const route of routes) {
  const file = path.join('dist', route, 'index.html');
  if (!fs.existsSync(file)) { failures.push(`${route}: no ${file}`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const fail = (why) => failures.push(`${route}: ${why}`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail('no <title>');
  if (!html.includes('rel="canonical"')) fail('no canonical');
  if (route !== '/' && !html.includes('data-reading')) fail('not in the reading layout');
  if ((route === '/' || route === '/me') && !html.includes('"@type":"Person"')) fail('no Person JSON-LD');
  if (route === '/') ['/books', '/builds', '/me'].forEach((to) => html.includes(`href="${to}"`) || fail(`no index link to ${to}`));
  if (postRoutes.includes(route)) {
    const start = firstParagraph(route.split('/')[2]);
    if (!start || !quotes(text(html)).includes(quotes(start))) fail(`post text missing ("${start}")`);
  }
}

// the earlier addresses still lead somewhere
for (const old of ['/blog', '/shelf', '/projects', '/photography', ...posts.map((s) => `/blog/${s}`)]) {
  const file = path.join('dist', old, 'index.html');
  if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes('http-equiv="refresh"')) failures.push(`${old}: no redirect page`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`ok ${routes.length} routes`);
