// One address per app, and where each entry lives under it. Plain functions of
// the frontmatter, so the build (vite.config.js) and the app agree.
export const postPath = (post) => `/${post.frontmatter.book ? 'books' : 'notes'}/${post.slug}`;
export const tripPath = (slug) => `/trips/${slug}`;

// The site's earlier addresses, kept working: each sends you to its new one.
export const MOVED = { '/shelf': '/books', '/projects': '/builds', '/photography': '/trips', '/blog': '/notes' };
