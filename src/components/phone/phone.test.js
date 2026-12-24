import { test, expect, vi } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createRouter, createMemoryHistory } from 'vue-router';
import { APPS, feedItems } from '../../phone/apps.js';
import HomeScreen from './HomeScreen.vue';
import AppFeed from './AppFeed.vue';
import ContactScreen from './ContactScreen.vue';

async function render(comp, props = {}) {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { render: () => null } }] });
  const app = createSSRApp({ render: () => h(comp, props) });
  app.use(router);
  await router.push('/');
  await router.isReady();
  return renderToString(app);
}
const hrefs = (html) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));

test('the home screen links every app', async () => {
  const html = await render(HomeScreen);
  for (const a of APPS) {
    expect(hrefs(html)).toContain(`/?app=${a.id}`);
    expect(html).toContain(`>${a.name}<`);
  }
});

test('a feed is a list of links to the pages you read', async () => {
  for (const id of ['books', 'trips', 'notes', 'builds', 'me']) {
    const html = await render(AppFeed, { app: id });
    expect(html, id).toMatch(/<ol[^>]*class="feed__list/);
    const links = hrefs(html);
    for (const item of feedItems(id)) expect(links, `${id} ${item.key}`).toContain(item.to);
  }
});

test('every feed ends, and its end goes to the list of everything', async () => {
  for (const a of APPS.filter((x) => x.id !== 'contact')) {
    const html = await render(AppFeed, { app: a.id });
    const last = html.slice(html.lastIndexOf('<li'));
    expect(last, a.id).toContain('feed__end');
    expect(hrefs(last), a.id).toContain(a.list);
  }
});

test('contact is one screen', async () => {
  const html = await render(ContactScreen);
  expect(html).toContain('mailto:contact@laijie.dev');
  for (const to of ['https://github.com/LaijieJi', 'https://linkedin.com/in/laijie-ji', 'https://www.instagram.com/laijie.jpg/']) expect(hrefs(html)).toContain(to);
});

test('no app claims to be the current page', async () => {
  expect(await render(HomeScreen)).not.toContain('aria-current');
  expect(await render(AppFeed, { app: 'notes' })).not.toContain('aria-current');
  expect(await render(ContactScreen)).not.toContain('aria-current');
});

test('the home screen shows what he is reading now, over his own photo', async () => {
  const { readingList } = await import('../../data/books.js');
  const html = await render(HomeScreen);
  for (const b of readingList) expect(html).toContain(b.title);
  expect(html).toMatch(/home-screen__wall[^>]*>|class="home-screen__wall/);
});

test('the books rise the first time the shelf is seen, and only then', async () => {
  vi.resetModules();
  const { default: Fresh } = await import('./AppFeed.vue');
  const rises = async (item) => (await render(Fresh, { app: 'books', item })).includes('mini-shelf__row--rise');
  expect(await rises('book-to-live')).toBe(false); // back at a review: the shelf is out of sight
  expect(await rises('')).toBe(true);
  expect(await rises('')).toBe(false);
});

test('a feed opened fresh says it scrolls; one opened at an item does not', async () => {
  expect(await render(AppFeed, { app: 'trips' })).toContain('feed__hint');
  expect(await render(AppFeed, { app: 'trips', item: feedItems('trips')[1].key })).not.toContain('feed__hint');
});
