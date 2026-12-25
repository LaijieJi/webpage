import posts, { cardKicker, cardTitle } from '../data/posts.js';
import { dateShort } from '../data/dates.js';
import { asSentence } from '../data/text.js';
import { postPath, tripPath } from '../data/paths.js';
import entries from '../data/photography.js';
import { mediaFor } from '../data/photoMedia.js';
import { coverFor } from '../data/covers.js';
import projects from '../data/projects.json';
import { CHAPTERS } from '../components/panels/life.js';
import { munichImg } from '../data/media.js';
import { PLACE_PHOTOS } from '../data/placePhotos.js';
import { WAYS } from '../data/contact.js';

// Covers for the notes, from each post itself: its photo, or its own facts drawn.
const NOTE_COVERS = {
  'a-year-since-munich': { image: { src: munichImg.src, webp: munichImg.webp, ratio: munichImg.ratio, blur: munichImg.blur } },
  'a-miata-of-my-own': { art: { kind: 'odometer', reading: '209,000', unit: 'km', specs: 'Mazda MX-5 | ND | 2015 | Soul Red' } }
};

// The apps on the phone, in the order of its home screen. `list` is the
// page that lists everything the app holds, for when you put the phone down.
export const APPS = [
  { id: 'books', name: 'Books', list: '/books' },
  { id: 'trips', name: 'Trips', list: '/trips' },
  { id: 'notes', name: 'Notes', list: '/notes' },
  { id: 'builds', name: 'Builds', list: '/builds' },
  { id: 'me', name: 'Me', list: '/me' },
  { id: 'contact', name: 'Contact', list: '/contact' }
];

export const slugOf = (name) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const when = (value) => Date.parse(value || '') || 0;

const isBook = (post) => Boolean(post.frontmatter.book);
const postItem = (post) => ({
  key: post.slug,
  kicker: cardKicker(post),
  title: cardTitle(post),
  lede: asSentence(post.frontmatter.excerpt),
  to: postPath(post),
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
      kicker: `${(m.place || e.frontmatter.title).split(' | ')[0]} | ${dateShort(e.frontmatter.date)}`,
      title: e.frontmatter.title,
      lede: asSentence(e.frontmatter.excerpt),
      to: tripPath(e.slug),
      date: when(e.frontmatter.date),
      // it fills the screen's height, so it is drawn about 1.5 times as wide as that
      image: { src: m.image, webp: m.webp, ratio: m.ratio, blur: m.blur, sizes: '150vh' }
    };
  }),
  builds: () => projects.map((p) => ({
    key: slugOf(p.name),
    kicker: `${p.dates} | ${p.tech}`,
    title: p.name,
    lede: p.summary,
    to: `/builds#${slugOf(p.name)}`,
    art: { kind: 'window', repo: p.href.replace('https://github.com/', ''), stack: p.tech.split(' | ') }
  })),
  me: () => CHAPTERS.map((c) => ({ key: `place-${c.year}`, kicker: String(c.year), title: c.place, lede: c.text, to: `/me#place-${c.year}`, image: PLACE_PHOTOS[c.year] })),
  contact: () => []
};

// What an app shows, newest first; every feed ends after its last item.
export function feedItems(id) {
  return FEEDS[id] ? FEEDS[id]() : [];
}

// The menu under an app's icon: a few things in it, each opening the app there.
const CUTS = {
  books: ['Top rated', () => posts.filter(isBook).sort((a, b) => b.frontmatter.rating - a.frontmatter.rating).map(postItem)],
  trips: ['Latest trips', FEEDS.trips],
  notes: ['Latest notes', FEEDS.notes],
  builds: ['Projects', FEEDS.builds],
  me: ["Where I've lived", () => FEEDS.me().reverse()]
};
export function shortcuts(id) {
  if (id === 'contact') return { label: 'Reach me', items: WAYS.map(({ label, href, out }) => ({ title: label, href, out })) };
  const [label, items] = CUTS[id];
  return { label, items: items().slice(0, 3).map(({ key, title, image }) => ({ title, image, to: { path: '/', query: { app: id, item: key } } })) };
}

// The app a page belongs to: where picking the phone up from it takes you.
export function appOf(path) {
  const first = path.split('/')[1];
  return APPS.some((a) => a.id === first) ? first : null;
}

// From a page back to the phone: the app it belongs to, at its own item
// (a post's slug, or the place on the page its #hash names).
export function pickUpTarget(path, hash = '') {
  const app = appOf(path);
  if (!app) return { path: '/', query: {} };
  const item = path.split('/')[2] || hash.slice(1);
  return { path: '/', query: item ? { app, item } : { app } };
}
