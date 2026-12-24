import { test, expect } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { createHead } from '@unhead/vue/server';
import HomeView from './HomeView.vue';

async function render(url) {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: HomeView }, { path: '/:p(.*)*', component: { render: () => null } }] });
  const app = createSSRApp({ render: () => h(RouterView) });
  app.use(router);
  app.use(createHead());
  await router.push(url);
  await router.isReady();
  return renderToString(app);
}

test('the home is a real page without JavaScript', async () => {
  const html = await render('/');
  expect(html).toMatch(/<h1[^>]*>Laijie Ji<\/h1>/);
  expect(html).toContain("Software developer in Valencia, working through a master&#39;s in AI at the UPV.");
  for (const to of ['/books', '/notes', '/trips', '/builds', '/me', '/contact']) expect(html, to).toContain(`href="${to}"`);
});

test('the home screen is the first thing the phone shows', async () => {
  expect(await render('/')).toContain('home-screen');
});

test('an app in the URL does not change the first render (it matches the prerendered home)', async () => {
  const html = await render('/?app=trips');
  expect(html).toContain('home-screen__apps');
});

test('the normal website has a home of its own, one link from the phone', async () => {
  expect(await render('/')).toContain('href="/home"');
  const { routes } = await import('../router.js');
  expect(routes.some((r) => r.path === '/home')).toBe(true);
});
