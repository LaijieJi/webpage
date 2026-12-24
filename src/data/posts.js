import { defineAsyncComponent } from 'vue';
import { posts as meta } from 'virtual:entry-meta';
import { dateShort } from './dates.js';

// The lists only need each entry's frontmatter, built in (vite.config.js); its
// body is a chunk of its own, fetched when the entry is opened.
const bodies = import.meta.glob('../posts/*.md');

function normalizeTags(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    return value
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

// One fetch per body, shared by the router (which waits for it before showing
// the page) and the component, which then renders without a gap.
const loaded = {};
export function loadPostBody(slug) {
  const load = bodies[`../posts/${slug}.md`];
  if (!load) return Promise.resolve();
  // a failed fetch is forgotten, so opening the entry again tries again
  return (loaded[slug] ||= load().then((mod) => mod.default, (error) => {
    delete loaded[slug];
    throw error;
  }));
}

const posts = Object.entries(meta)
  .map(([slug, mod]) => ({
    slug,
    component: defineAsyncComponent(() => loadPostBody(slug)),
    readingTime: mod.readingTime || 1,
    frontmatter: {
      title: mod.title || slug,
      date: mod.date || '',
      tags: normalizeTags(mod.tags),
      excerpt: mod.excerpt || '',
      variant: mod.variant || '',
      book: mod.book || '',
      bookAuthor: mod.bookAuthor || '',
      rating: Number(mod.rating) || 0 // out of 5; book reviews only
    }
  }))
  .sort((a, b) => toTime(b.frontmatter.date) - toTime(a.frontmatter.date));

export default posts;

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug);
}

// Newer = more recent (the list is sorted newest-first); older = further back.
export function getAdjacentPosts(slug) {
  const i = posts.findIndex((post) => post.slug === slug);
  if (i === -1) return { newer: null, older: null };
  return {
    newer: i > 0 ? posts[i - 1] : null,
    older: i < posts.length - 1 ? posts[i + 1] : null
  };
}

/* ---- How an entry reads on its catalogue card (the journal's drawer and
   the head of each post) ------------------------------------------------- */

// Book reviews are filed under their author; anything else under its subject.
export function cardByline(post) {
  const fm = post.frontmatter;
  return fm.bookAuthor || lifeByline(fm.tags[0]);
}

// "erasmus" -> "Life | Erasmus": the shelf it's on, then its subject.
export function lifeByline(tag) {
  return tag ? `Life | ${tag[0].toUpperCase()}${tag.slice(1)}` : '';
}

export function cardTitle(post) {
  const fm = post.frontmatter;
  return fm.book || fm.title.replace(/^Book Review - /, '');
}

// What else it is filed under, from its tags: ['books', 'historical-fiction']
// -> 'historical fiction'. A non-book entry's first tag is already its byline.
export function cardGenre(post) {
  const fm = post.frontmatter;
  return fm.tags
    .filter((tag, i) => tag !== 'books' && (fm.bookAuthor || i > 0))
    .map((tag) => tag.replace(/-/g, ' '))
    .join(', ');
}

export function cardStamp(post) {
  return dateShort(post.frontmatter.date);
}

// The line over an entry's title, the same on its phone card and its page:
// a book's author and rating; anything else, its byline.
export function cardKicker(post) {
  const fm = post.frontmatter;
  // one decimal always, so "4.0/5" sits beside "4.4/5" as the same kind of number
  return fm.book ? `${fm.bookAuthor}${fm.rating ? ` | ${Number(fm.rating).toFixed(1)}/5` : ''}` : cardByline(post);
}

function toTime(value) {
  const time = Date.parse(value || '');
  return Number.isNaN(time) ? 0 : time;
}
