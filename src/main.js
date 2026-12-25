import { ViteSSG } from 'vite-ssg';
import { routes, scrollBehavior, loadEntry } from './router.js';
import { onRoute } from './phone/timeline.js';
import { warm } from './warm.js';
import { morphTrips } from './tripMorph.js';
import App from './App.vue';
import './styles/fonts.css';
import './styles/main.css';

export const createApp = ViteSSG(App, { routes, scrollBehavior }, ({ router, isClient }) => {
  router.beforeResolve(loadEntry);
  if (isClient) morphTrips(router); // after the entry has loaded: the page is held still while it plays
  if (isClient) router.isReady().then(() => warm(router));
  router.afterEach((to) => onRoute(to.path));
});
