import posts, { loadPostBody } from './data/posts.js';
import { postPath, tripPath, MOVED } from './data/paths.js';
import { loadPhotoBody } from './data/photography.js';

// The home (the phone) is drawn by App.vue itself, so it can stay up while a
// page arrives over it. Every other view loads on demand.
const PlainHomeView = () => import('./views/PlainHomeView.vue');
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
  { path: '/home', name: 'plain-home', component: PlainHomeView },
  { path: '/me', name: 'me', component: MeView },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/builds', name: 'builds', component: ProjectsView },
  { path: '/books', name: 'books', component: ShelfView },
  { path: '/notes', name: 'notes', component: BlogIndexView },
  // An entry's page waits for its text (meta.load, see loadEntry below). A
  // review lives under /books, a note under /notes: the wrong one redirects.
  { path: '/books/:slug', name: 'book', component: BlogPostView, props: true, meta: { load: loadPostBody }, beforeEnter: rightShelf },
  { path: '/notes/:slug', name: 'note', component: BlogPostView, props: true, meta: { load: loadPostBody }, beforeEnter: rightShelf },
  { path: '/trips', name: 'trips', component: PhotographyIndexView },
  { path: '/trips/:slug', name: 'trip', component: PhotographyPostView, props: true, meta: { load: loadPhotoBody } },
  // the earlier addresses (the build also leaves a redirect page at each)
  ...Object.entries(MOVED).map(([from, to]) => ({ path: from, redirect: (r) => ({ path: from === '/blog' && r.query.shelf === 'books' ? '/books' : to, query: {}, hash: r.hash }) })),
  { path: '/blog/:slug', redirect: (r) => ({ path: postPath(postOf(r.params.slug)), hash: r.hash }) },
  { path: '/photography/:slug', redirect: (r) => ({ path: tripPath(r.params.slug), hash: r.hash }) },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView
  }
];

// an unknown slug stays a note, so it lands on the not-found page
const postOf = (slug) => posts.find((p) => p.slug === slug) || { slug, frontmatter: {} };
function rightShelf(to) {
  const path = postPath(postOf(to.params.slug));
  if (posts.some((p) => p.slug === to.params.slug) && path !== to.path) return { path, hash: to.hash };
}

// Before any navigation lands - including from one entry to the next, which
// stays on the same route - fetch the entry's text, so the page never shows
// without it. A failed fetch doesn't block the way: the page tries again.
// Resolves to nothing either way - a guard that returns an object redirects.
export function loadEntry(to) {
  if (to.meta.load) return to.meta.load(to.params.slug).then(() => {}, () => {});
}

// A new page opens at its top (or at its hash); Back returns to where you were.
// At once: the smooth scroll (main.css) is for moving within a page.
export function scrollBehavior(to, from, saved) {
  if (saved) return { ...saved, behavior: 'instant' };
  if (to.hash) return { el: to.hash };
  return { top: 0, behavior: 'instant' };
}
