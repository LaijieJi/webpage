import { pictured } from './phone/runner.js';

// Between the list of trips and one of them, the photo is the same photo: it
// grows from its print into the page's picture, and goes back (a view
// transition; main.css times it). Any other browser, or less motion: a plain swap.

const tripOf = (path) => path.match(/^\/trips(?:\/([^/]+))?\/?$/);

// the trip whose photo both pages show: going from the list to it, or back
export function sharedTrip(to, from) {
  const a = tripOf(to), b = tripOf(from);
  return a && b && Boolean(a[1]) !== Boolean(b[1]) ? a[1] || b[1] : null;
}

const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

export function morphTrips(router) {
  let swiped = false; // the browser already animated this Back itself (a swipe)
  addEventListener('popstate', (e) => { swiped = Boolean(e.hasUAVisualTransition); });

  router.beforeResolve((to, from) => {
    const slug = sharedTrip(to.path, from.path), skip = swiped;
    swiped = false;
    if (!slug || skip || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const photo = () => document.querySelector(`[data-trip="${CSS.escape(slug)}"] img`);
    const old = photo();
    if (!old || !inView(old)) return;
    old.style.viewTransitionName = 'trip-photo';

    return new Promise((go) => {
      const morph = document.startViewTransition(async () => {
        const landed = new Promise((r) => { const off = router.afterEach(() => { off(); r(); }); });
        go();
        await landed;
        await new Promise((r) => setTimeout(r)); // the page is drawn and scrolled
        const img = photo();
        if (img) {
          img.loading = 'eager'; // a lazy one would wait to be seen
          await pictured({ querySelectorAll: () => [img] }, 300); // the page holds still meanwhile: not for long
        }
        if (img?.complete && inView(img)) img.style.viewTransitionName = 'trip-photo';
        else morph.skipTransition();
      });
      morph.ready.catch(() => {}); // skipped: the page has changed all the same
      morph.finished.finally(() => { const img = photo(); if (img) img.style.viewTransitionName = ''; });
    });
  });
}
