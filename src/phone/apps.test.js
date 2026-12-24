import { test, expect } from 'vitest';
import posts from '../data/posts.js';
import { APPS, feedItems, appOf, pickUpTarget } from './apps.js';

const time = (item) => item.date;

test('every app is one of six, with its list page', () => {
  expect(APPS.map((a) => [a.id, a.list])).toEqual([
    ['books', '/books'], ['trips', '/trips'], ['notes', '/notes'],
    ['builds', '/builds'], ['me', '/me'], ['contact', '/contact']
  ]);
  for (const a of APPS) expect(a.name).toMatch(/\S/);
});

test('books are the reviews, notes the rest', () => {
  const books = feedItems('books').map((i) => i.to), notes = feedItems('notes').map((i) => i.to);
  const isBook = new Set(posts.filter((p) => p.frontmatter.book).map((p) => `/books/${p.slug}`));
  expect(books.every((to) => isBook.has(to))).toBe(true);
  expect(notes.some((to) => isBook.has(to))).toBe(false);
  expect(new Set([...books, ...notes]).size).toBe(posts.length);
});

test('feeds are newest first and end', () => {
  for (const id of ['books', 'notes', 'trips']) {
    const dates = feedItems(id).map(time);
    expect(dates, id).toEqual([...dates].sort((a, b) => b - a));
  }
  expect(feedItems('contact')).toEqual([]);
  expect(feedItems('me').every((i) => i.to === `/me#${i.key}`)).toBe(true);
  expect(feedItems('builds').every((i) => i.to.startsWith('/builds#'))).toBe(true);
});

test('every item says what it is and where it goes', () => {
  for (const { id } of APPS) for (const i of feedItems(id)) {
    expect(i.key, id).toMatch(/\S/);
    expect(i.title, id).toMatch(/\S/);
    expect(i.to, id).toMatch(/^\//);
    expect(i.kicker, id).not.toContain('·');
  }
});

test('a direct visit can pick the phone up at its own item', () => {
  expect(pickUpTarget('/books/book-to-live')).toEqual({ path: '/', query: { app: 'books', item: 'book-to-live' } });
  expect(pickUpTarget('/notes/a-miata-of-my-own')).toEqual({ path: '/', query: { app: 'notes', item: 'a-miata-of-my-own' } });
  expect(pickUpTarget('/trips/trieste')).toEqual({ path: '/', query: { app: 'trips', item: 'trieste' } });
  expect(pickUpTarget('/trips')).toEqual({ path: '/', query: { app: 'trips' } });
  expect(pickUpTarget('/nowhere')).toEqual({ path: '/', query: {} });
});

test('which app a page belongs to', () => {
  expect(appOf('/books/book-to-live')).toBe('books');
  expect(appOf('/books')).toBe('books');
  expect(appOf('/notes/a-year-since-munich')).toBe('notes');
  expect(appOf('/notes')).toBe('notes');
  expect(appOf('/trips')).toBe('trips');
  expect(appOf('/trips/prague')).toBe('trips');
  expect(appOf('/builds')).toBe('builds');
  expect(appOf('/me')).toBe('me');
  expect(appOf('/contact')).toBe('contact');
  expect(appOf('/')).toBe(null);
});

test('every build has its place on the projects page', async () => {
  const fs = await import('node:fs');
  const view = fs.readFileSync(new URL('../views/ProjectsView.vue', import.meta.url), 'utf8');
  expect(view).toContain(':id="slugOf(project.name)"');
});

test('picking up from a place on a page opens the feed at it', () => {
  expect(pickUpTarget('/builds', '#flow')).toEqual({ path: '/', query: { app: 'builds', item: 'flow' } });
  const me = feedItems('me');
  expect(me[0].to).toBe(`/me#${me[0].key}`);
  expect(pickUpTarget('/me', `#${me[0].key}`)).toEqual({ path: '/', query: { app: 'me', item: me[0].key } });
});

test('every feed item has a cover: a photo or a drawing from its own facts', () => {
  for (const id of ['books', 'trips', 'notes', 'builds', 'me']) {
    for (const item of feedItems(id)) expect(Boolean(item.image || item.art), `${id}/${item.key}`).toBe(true);
  }
  const miata = feedItems('notes').find((i) => i.key === 'a-miata-of-my-own');
  expect(miata.art).toEqual({ kind: 'odometer', reading: '209,000', unit: 'km', specs: 'Mazda MX-5 | ND | 2015 | Soul Red' });
  expect(feedItems('notes').find((i) => i.key === 'a-year-since-munich').image.src).toBeTruthy();
  expect(feedItems('builds')[0].art).toMatchObject({ kind: 'window', repo: 'LaijieJi/flow', stack: ['Python', 'SQLite', 'TUI'] });
  // someone else's photo names its author, its source and its licence; Munich's is his own
  for (const { key, image } of feedItems('me')) {
    expect(image.src, key).toBeTruthy();
    if (key === 'place-2025') expect(image.credit).toBeUndefined();
    else expect(Object.values(image.credit).filter(Boolean), key).toHaveLength(4);
  }
});

test('every photo has its blurred preview (scripts/blur.py)', () => {
  for (const id of ['trips', 'me']) for (const item of feedItems(id)) expect(item.image.blur, item.key).toMatch(/^data:image/);
});
