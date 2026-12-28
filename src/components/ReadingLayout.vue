<template>
  <!-- Every page you read, in one layout: the way back to the phone (and, on an
       entry, to the rest of its app), his name, then the page. The bar goes
       up out of the way as you read down and comes back as soon as you scroll up. -->
  <div class="reading" data-reading>
    <header class="reading__bar" :class="{ 'reading__bar--away': away }">
      <div class="reading__bar-in">
        <button class="reading__back pill" type="button" @click="pickUpPhone">
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>{{ back }}
        </button>
        <router-link v-if="crumb" class="reading__crumb link" :to="crumb.to">{{ crumb.label }}</router-link>
        <router-link class="reading__name" :to="stage.plain ? '/home' : '/'"><img class="reading__avatar" :src="avatar" alt="" width="32" height="32" /><span class="reading__name-text">Laijie Ji</span></router-link>
      </div>
    </header>
    <div ref="el" class="reading__page">
      <slot />
    </div>
    <footer class="reading__foot">
      <nav class="reading__foot-in" aria-label="All sections">
        <router-link v-for="a in APPS" :key="a.id" class="reading__section link" :to="a.list">{{ a.name }}</router-link>
      </nav>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { stage, begin } from '../phone/timeline.js';
import { APPS, pickUpTarget, appOf } from '../phone/apps.js';
import avatar from '../assets/media/avatar-small.webp';

const el = ref(null);
const route = useRoute();
const router = useRouter();

// on an entry, the rest of its app: every note, every book, every trip
const CRUMBS = {
  notes: { to: '/notes', label: 'All notes' },
  books: { to: '/books', label: 'All books' },
  trips: { to: '/trips', label: 'All trips' }
};
const crumb = computed(() => (route.path.split('/')[2] ? CRUMBS[appOf(route.path)] : null));

// the bar leaves while you read down and returns the moment you scroll up: in
// CSS where the browser can tell the scroll direction (scroll-state queries),
// by this script elsewhere
const away = ref(false);
let lastY = 0;
function onScroll() {
  // clamped, so the rubber band at either end doesn't flip the direction
  const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
  if (Math.abs(y - lastY) < 8) return;
  away.value = y > lastY && y > 120;
  lastY = y;
}
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll));

// back to the phone, at this page's own item, if you put it down this visit;
// in from outside (a search, a shared link) you never saw it: Home, its home screen
// Reading it as a normal website: Home is /home, and from there, the phone.
const back = computed(() => {
  if (route.path === '/home') return 'Use the phone';
  return stage.puts && !stage.plain ? 'Pick up the phone' : 'Home';
});
function pickUpPhone() {
  if (stage.plain && route.path !== '/home') return router.push('/home');
  if (!stage.puts) return router.push('/');
  const target = pickUpTarget(route.path, route.hash);
  if (!begin('up')) return;
  stage.target = target; // App mounts the phone under the page; HomeView plays the rest
}

onMounted(async () => {
  if (route.path === '/home') stage.plain = true;
  if (!CSS.supports('container-type', 'scroll-state')) window.addEventListener('scroll', onScroll, { passive: true });
  await nextTick();
  // a hash (/builds#flow) scrolls there; otherwise keyboard and
  // screen-reader users land on the heading
  const target = route.hash && el.value.querySelector(route.hash);
  if (target) target.scrollIntoView();
  const h = el.value.querySelector('h1');
  if (!h) return;
  h.id ||= 'page-title';
  el.value.setAttribute('aria-labelledby', h.id);
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
});
</script>

<style scoped>
.reading {
  position: relative;
  z-index: 5; /* over the phone and its corner line while it arrives */
  min-height: 100vh;
  background: var(--panel-paper);
  color: var(--panel-ink);
}

.reading__bar {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--paper);
  transition: transform 260ms var(--ease-out);
}

.reading__bar--away:not(:focus-within) {
  transform: translateY(-100%);
}

.reading__bar-in {
  display: flex;
  align-items: center;
  gap: 8px 20px;
  /* the text column's width, so its line ends where the text does */
  --gutter: clamp(20px, 5vw, 56px);
  width: min(100% - 2 * var(--gutter), 1100px - 2 * var(--gutter));
  margin: 0 auto;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
}

.reading__back {
  padding-left: 12px;
}

.reading__back svg {
  width: 7px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.reading__crumb {
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 400 14px/1 var(--font-sans);
}

.reading__name {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  font: 650 15px/1 var(--font-sans);
  letter-spacing: -0.01em;
  color: var(--navy);
  white-space: nowrap;
}

/* his avatar beside his name, as on the phone's contact card */
.reading__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--line);
}

.reading__page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px clamp(20px, 5vw, 56px) 96px;
}

/* the rest of the site, from any page, as the bar at the top is set */
.reading__foot-in {
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
  --gutter: clamp(20px, 5vw, 56px);
  width: min(100% - 2 * var(--gutter), 1100px - 2 * var(--gutter));
  margin: 0 auto;
  padding: 12px 0 32px;
  border-top: 1px solid var(--line);
}

.reading__section {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  min-width: 24px;
  font: 400 15px/1 var(--font-sans);
}

.reading__section[aria-current='page'] {
  color: var(--ink);
  text-decoration: none;
}

.reading__page :deep(h1:focus) {
  outline: none;
}

/* a narrow phone: the avatar alone says whose site it is */
@media (max-width: 420px) {
  .reading__name-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
</style>

<style>
/* Unscoped, on the root scroller of a reading page: it remembers the scroll
   direction (the bar leaves going down), and anything scrolled or tabbed to
   lands below the bar, not behind it. */
:root:has([data-reading]) {
  container-type: scroll-state;
  scroll-padding-top: 84px;
}

@container scroll-state((scrolled: bottom) and (scrollable: top)) {
  .reading__bar:not(:focus-within) {
    transform: translateY(-100%);
  }
}
</style>
