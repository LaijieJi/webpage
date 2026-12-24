import { loadRouteLocation } from 'vue-router';
import { loadEntry } from './router.js';
import { APPS, feedItems } from './phone/apps.js';

// Fetching what is likely to be opened next, before it is asked for, so pages
// and photos are there when they come in. Nothing here can fail out loud: what
// doesn't arrive is fetched again when it is needed.

const thrifty = () => navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');

// a page's code, and its text if it is an entry
export function ahead(router, to) {
  const route = router.resolve(to);
  if (!route.matched.length || route.matched.some((r) => r.redirect)) return Promise.resolve();
  return Promise.all([loadRouteLocation(route), loadEntry(route)]).catch(() => {});
}

// a photo, at the size its card will pick
function photo({ src, webp, sizes = PHOTO_SIZES }) {
  const img = new Image();
  img.fetchPriority = 'low';
  if (webp) { img.sizes = sizes; img.srcset = webp; } else img.src = src;
  return img.decode().catch(() => {});
}
export const PHOTO_SIZES = '(max-width: 640px) 100vw, 360px';

// Once the first page has settled: the other pages' code and, if it is the
// phone, the photo each app opens on, one at a time.
export function warm(router) {
  // a finger down, or a pointer over a link: some 100 ms before the click
  const near = (e) => {
    const a = e.target.closest?.('a[href^="/"]');
    if (a && !thrifty()) ahead(router, a.getAttribute('href'));
  };
  addEventListener('pointerdown', near, { passive: true });
  addEventListener('pointerover', near, { passive: true });

  const away = () => router.currentRoute.value.fullPath !== '/';
  const start = async () => {
    if (thrifty()) return;
    for (const to of ['/home', ...APPS.map((a) => a.list), feedItems('books')[0].to, feedItems('trips')[0].to]) await ahead(router, to);
    if (away()) return;
    document.fonts?.load('italic 400 16px Literata').catch(() => {});
    for (const app of ['trips', 'me', 'notes', 'books']) {
      const { image } = feedItems(app)[0];
      if (away()) return; // something is open: it comes first
      if (image) await photo(image);
    }
  };
  const idle = () => (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(start);
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}
