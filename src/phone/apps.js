import posts, { cardByline, cardTitle } from '../data/posts.js';
import entries from '../data/photography.js';
import { mediaFor } from '../data/photoMedia.js';
import { coverFor } from '../data/covers.js';
import projects from '../data/projects.json';
import { CHAPTERS } from '../components/panels/life.js';
import { munichImg } from '../data/media.js';

// Covers for the notes, from each post itself: its photo, or its own facts drawn.
const NOTE_COVERS = {
  'a-year-since-munich': { image: { src: munichImg.src, webp: munichImg.webp, ratio: munichImg.ratio } },
  'a-miata-of-my-own': { art: { kind: 'odometer', reading: '209,000', unit: 'km', specs: 'Mazda MX-5 | ND | 2015 | Soul Red' } }
};

// The apps on the phone, in the order of its home screen. `list` is the
// page that lists everything the app holds, for when you put the phone down.
export const APPS = [
  { id: 'books', name: 'Books', list: '/shelf' },
  { id: 'trips', name: 'Trips', list: '/photography' },
  { id: 'notes', name: 'Notes', list: '/blog' },
  { id: 'builds', name: 'Builds', list: '/projects' },
  { id: 'me', name: 'Me', list: '/me' },
  { id: 'contact', name: 'Contact', list: '/contact' }
];

export const slugOf = (name) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const when = (value) => Date.parse(value || '') || 0;
const dateLong = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const isBook = (post) => Boolean(post.frontmatter.book);
const postItem = (post) => ({
  key: post.slug,
  kicker: isBook(post) ? `${post.frontmatter.bookAuthor}${post.frontmatter.rating ? ` | ${post.frontmatter.rating}/5` : ''}` : cardByline(post),
  title: cardTitle(post),
  lede: post.frontmatter.excerpt,
  to: `/blog/${post.slug}`,
  date: when(post.frontmatter.date),
  ...(isBook(post) && coverFor(post.slug) ? { image: { src: coverFor(post.slug) } } : {}),
  ...NOTE_COVERS[post.slug]
});

const FEEDS = {
  books: () => posts.filter(isBook).map(postItem),
  notes: () => posts.filter((p) => !isBook(p)).map(postItem),
  trips: () => entries.map((e) => {
    const m = mediaFor(e.slug);
    return {
      key: e.slug,
      kicker: `${(m.place || e.frontmatter.title).split(' | ')[0]} | ${dateLong(e.frontmatter.date)}`,
      title: e.frontmatter.title,
      lede: e.frontmatter.excerpt,
      to: `/photography/${e.slug}`,
      date: when(e.frontmatter.date),
      image: { src: m.image, webp: m.webp, ratio: m.ratio }
    };
  }),
  builds: () => projects.map((p) => ({
    key: slugOf(p.name),
    kicker: `${p.dates} | ${p.tech}`,
    title: p.name,
    lede: p.summary,
    to: `/projects#${slugOf(p.name)}`,
    art: { kind: 'window', repo: p.href.replace('https://github.com/', ''), stack: p.tech.split(' | ') }
  })),
  me: () => CHAPTERS.map((c) => ({ key: `place-${c.year}`, kicker: String(c.year), title: c.place, lede: c.text, to: `/me#place-${c.year}`, art: { kind: 'place', year: c.year } })),
  contact: () => []
};

// What an app shows, newest first; every feed ends after its last item.
export function feedItems(id) {
  return FEEDS[id] ? FEEDS[id]() : [];
}

const BOOK_SLUGS = new Set(posts.filter(isBook).map((p) => p.slug));

// The app a page belongs to: where picking the phone up from it takes you.
export function appOf(path) {
  const [, first, slug] = path.split('/');
  if (first === 'blog') return slug && BOOK_SLUGS.has(slug) ? 'books' : 'notes';
  if (first === 'shelf') return 'books';
  if (first === 'photography') return 'trips';
  if (first === 'projects') return 'builds';
  if (first === 'me') return 'me';
  if (first === 'contact') return 'contact';
  return null;
}

// From a page back to the phone: the app it belongs to, at its own item
// (a post's slug, or the place on the page its #hash names).
export function pickUpTarget(path, hash = '') {
  const app = appOf(path);
  if (!app) return { path: '/', query: {} };
  const item = path.split('/')[2] || hash.slice(1);
  return { path: '/', query: item ? { app, item } : { app } };
}
