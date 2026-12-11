import { loadPostBody } from './data/posts.js';
import { loadPhotoBody } from './data/photography.js';

// The home (the phone) is drawn by App.vue itself, so it can stay up while a
// page arrives over it. Every other view loads on demand.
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
  { path: '/', name: 'home', component: { render: () => null } },
  { path: '/me', name: 'me', component: MeView },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/projects', name: 'projects', component: ProjectsView },
  { path: '/blog', name: 'blog', component: BlogIndexView },
  // An entry's page waits for its text (meta.load, see loadEntry below).
  { path: '/blog/:slug', name: 'blog-post', component: BlogPostView, props: true, meta: { load: loadPostBody } },
  { path: '/shelf', name: 'shelf', component: ShelfView },
  { path: '/photography', name: 'photography', component: PhotographyIndexView },
  { path: '/photography/:slug', name: 'photography-post', component: PhotographyPostView, props: true, meta: { load: loadPhotoBody } },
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

// A new page opens at its top (or at its hash); Back returns to where you were.
export function scrollBehavior(to, from, saved) {
  if (saved) return saved;
  if (to.hash) return { el: to.hash };
  return { top: 0 };
}
