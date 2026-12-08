import HomeView from './views/HomeView.vue';
import { loadPostBody } from './data/posts.js';
import { loadPhotoBody } from './data/photography.js';

// Every other view loads on demand. HomeView stays eager: it is the entry route,
// so splitting it would only add a round trip before the first paint.
const MeView = () => import('./views/MeView.vue');
const ContactView = () => import('./views/ContactView.vue');
const ProjectsView = () => import('./views/ProjectsView.vue');
const BlogIndexView = () => import('./views/BlogIndexView.vue');
const BlogPostView = () => import('./views/BlogPostView.vue');
const ShelfView = () => import('./views/ShelfView.vue');
const PhotographyIndexView = () => import('./views/PhotographyIndexView.vue');
const PhotographyPostView = () => import('./views/PhotographyPostView.vue');
const NotFoundView = () => import('./views/NotFoundView.vue');

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/me', name: 'me', component: MeView },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/projects', name: 'projects', component: ProjectsView },
  { path: '/blog', name: 'blog', component: BlogIndexView },
  // An entry's page waits for its text (meta.load, see loadEntry below).
  { path: '/blog/:slug', name: 'blog-post', component: BlogPostView, props: true, meta: { load: loadPostBody, wide: true } },
  { path: '/shelf', name: 'shelf', component: ShelfView, meta: { wide: true } },
  { path: '/photography', name: 'photography', component: PhotographyIndexView, meta: { wide: true } },
  { path: '/photography/:slug', name: 'photography-post', component: PhotographyPostView, props: true, meta: { load: loadPhotoBody, wide: true } },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView
  }
];

// Before any navigation lands - including from one entry to the next, which
// stays on the same route - fetch the entry's text, so the page never shows
// without it. A failed fetch doesn't block the way: the page tries again.
// Resolves to nothing either way - a guard that returns an object redirects.
export function loadEntry(to) {
  if (to.meta.load) return to.meta.load(to.params.slug).then(() => {}, () => {});
}

// The window never scrolls: the house is fixed and each panel scrolls itself.
export function scrollBehavior() {
  return false;
}
