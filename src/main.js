import { ViteSSG } from 'vite-ssg';
import { routes, scrollBehavior, loadEntry } from './router.js';
import { onRoute } from './phone/timeline.js';
import App from './App.vue';
import './styles/main.css';

export const createApp = ViteSSG(App, { routes, scrollBehavior }, ({ router }) => {
  router.beforeResolve(loadEntry);
  router.afterEach((to) => onRoute(to.path));
});
