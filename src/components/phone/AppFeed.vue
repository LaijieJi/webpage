<template>
  <!-- An app: one thing per screen, swipe or arrow to the next. It ends. -->
  <div class="feed" :class="[`feed--${app}`, { 'feed--peek': peek }]" @keydown.esc="router.push('/')">
    <header class="feed__bar">
      <router-link v-slot="{ href, navigate }" to="/" custom><a class="feed__home" :href="href" @click="navigate"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>Home</a></router-link>
      <h2 class="feed__app">{{ name }}</h2>
      <!-- where you are in it, as the item's number (the list itself tells a screen reader) -->
      <span v-if="where" class="feed__pos" aria-hidden="true">{{ where }}</span>
    </header>
    <ol class="feed__list" tabindex="0" :aria-label="`${name}, one at a time. Arrow keys move, Enter opens.`" @keydown="onKey" @scroll.passive="onScroll" @wheel="onWheel" @touchstart.passive="aim = null">
      <li v-if="app === 'books'" class="feed__item feed__profile" data-key="__shelf">
        <BooksShelf :rise="!item" @open="open($event, { key: '__shelf', to: '/books' })" />
      </li>
      <li v-for="(item, i) in items" :key="item.key" class="feed__item" :data-key="item.key">
        <article class="card">
          <picture v-if="item.image" class="card__image">
            <source v-if="item.image.webp" type="image/webp" :srcset="item.image.webp" :sizes="item.image.sizes || PHOTO_SIZES" />
            <img :src="item.image.src" alt="" :style="item.image.blur && { background: `url(${item.image.blur}) center / cover` }" :loading="i === here || (settled && i <= here + 2) ? 'eager' : 'lazy'" :fetchpriority="i === here ? 'high' : 'auto'" decoding="async" @load="settled ||= i === here" @error="settled ||= i === here" />
          </picture>
          <FeedCover v-else-if="item.art" class="card__art" :art="item.art" />
          <div class="card__text">
            <p class="card__kicker">{{ item.kicker }}</p>
            <h3 class="card__title"><a :href="item.to" @click="open($event, item)">{{ item.title }}</a></h3>
            <p v-if="item.lede" class="card__lede">{{ item.lede }}</p>
            <span class="card__read pill" aria-hidden="true">{{ ACTION[app] }} →</span>
            <p v-if="item.image?.credit" class="card__credit">
              Photo (cropped): <a :href="item.image.credit.url" target="_blank" rel="noreferrer">{{ item.image.credit.by }}</a>,
              <a :href="item.image.credit.licenceUrl" target="_blank" rel="noreferrer">{{ item.image.credit.licence }}</a>
            </p>
          </div>
        </article>
      </li>
      <li class="feed__item feed__end" data-key="__end">
        <p class="feed__end-title">{{ END[app].title }}</p>
        <p class="feed__end-line">{{ END[app].line }}</p>
        <a class="feed__end-out pill pill--solid" :href="list" @click="open($event, { key: '__end', to: list })">{{ END[app].out }}</a>
      </li>
    </ol>
    <!-- until the first scroll of the visit (the list's own label tells a screen reader) -->
    <Transition name="hint">
      <p v-if="hint" class="feed__hint" aria-hidden="true"><span class="feed__hint-touch">Swipe up</span><span class="feed__hint-mouse">Scroll</span></p>
    </Transition>
  </div>
</template>

<script>
let scrolled = false; // this visit, in any app: the hint has done its job
</script>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { APPS, feedItems } from '../../phone/apps.js';
import BooksShelf from './BooksShelf.vue';
// what the card's pill says it does: reading, or looking
const ACTION = { books: 'Read', notes: 'Read', trips: 'See the photos', builds: 'See the project', me: 'Read more' };
import FeedCover from './FeedCover.vue';
import { hasActed } from '../../phone/modality.js';
import { ahead, PHOTO_SIZES } from '../../warm.js';
import { isNotch, notches } from '../../phone/wheel.js';

const props = defineProps({ app: { type: String, required: true }, item: { type: String, default: '' } });
const emit = defineEmits(['read']);

const meta = computed(() => APPS.find((a) => a.id === props.app));
const name = computed(() => meta.value?.name || '');
const list = computed(() => meta.value?.list || '/');
const items = computed(() => feedItems(props.app));

// each app's last screen: that it ends, and the page that holds all of it
const END = {
  books: { title: "That's every review.", line: 'Every book I have finished, reviewed or not, is on one page.', out: 'All books, on one page' },
  trips: { title: "That's every trip.", line: 'All of them are on one page too, a photo each.', out: 'All trips, on one page' },
  notes: { title: "That's every note.", line: 'They are on one page too, by year.', out: 'All notes, on one page' },
  builds: { title: "That's everything I've built.", line: 'All of it on one page, with what each taught me.', out: 'All builds, on one page' },
  me: { title: "That's me, so far.", line: 'The same story is on one page, with work and studies.', out: 'All of it, on one page' }
};

// where you are: "3 of 16" on an item; on the Books shelf, how many reviews
// follow it; nothing on the end screen
const at = ref(0); // the screen showing, counting the shelf
let aim = null; // the screen an arrow key is still scrolling to
const shelfFirst = computed(() => props.app === 'books');
const here = computed(() => at.value - (shelfFirst.value ? 1 : 0)); // the item showing
const settled = ref(props.app === 'books'); // its photo is in: the next two may load ahead, not before, or they slow it down (Books opens on its shelf)
const where = computed(() => {
  const i = here.value;
  if (i === -1) return `${items.value.length} reviews ↓`;
  return i >= 0 && i < items.value.length ? `${i + 1} of ${items.value.length}` : '';
});
function onScroll(e) {
  // the last screen to have reached the middle (on a short window they differ in height)
  const middle = e.target.scrollTop + e.target.clientHeight / 2;
  at.value = Math.max(0, slots().findLastIndex((li) => li.offsetTop <= middle));
  if (at.value === aim) aim = null;
  if (at.value > 0) { scrolled = true; hint.value = peek.value = false; }
}

// that there is more below: a word, and once the app has opened, the next
// screen looks in for a moment
const hint = ref(!props.item && !scrolled);
const peek = ref(false);
const timers = [];
onMounted(() => {
  if (!hint.value || reduced()) return;
  timers.push(setTimeout(() => { peek.value = hint.value; }, 1000), setTimeout(() => { peek.value = false; }, 1600));
});
onBeforeUnmount(() => timers.forEach(clearTimeout));

// a click opens the item by putting the phone down; a middle click or a
// modified one keeps doing what links do
function open(e, item) {
  if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  emit('read', item);
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const slots = () => [...(listRef().children || [])];
const listRef = () => document.querySelector(`.feed--${props.app} .feed__list`);
// where an arrow key moves from: where the last one is heading, else the screen
// showing (a wheel or a swipe leaves the focus behind); before the first if
// nothing in the list has been focused or scrolled yet
const current = () => aim ?? (at.value || (document.activeElement?.closest?.('.feed__item') ? 0 : -1));

// One notch of a mouse wheel, one screen: left to the browser, a few of them
// fall short of the next screen and snap back. Everything else (a trackpad, a
// zoom, a short window, which scrolls freely) is the browser's own scroll.
const move = notches();
function onWheel(e) {
  if (e.ctrlKey || !isNotch(e) || getComputedStyle(listRef()).scrollSnapType === 'none') { aim = null; return; }
  e.preventDefault();
  const way = move(e);
  if (way) go((aim ?? at.value) + way, false);
}

// a wheel over the bar at the foot, which lies over the list: one screen a gesture
let nudged = -Infinity;
function nudge(e) {
  if (e.timeStamp - nudged > 200 && Math.abs(e.deltaY) > 1) go((aim ?? at.value) + Math.sign(e.deltaY), false);
  nudged = e.timeStamp;
}
defineExpose({ nudge });

function go(to, focus = true) {
  const all = slots(), i = Math.max(0, Math.min(all.length - 1, to));
  aim = i;
  // only the list moves: scrollIntoView would also shift the scene around it
  listRef().scrollTo({ top: all[i].offsetTop, behavior: reduced() ? 'auto' : 'smooth' });
  if (focus) all[i].querySelector('a')?.focus({ preventScroll: true });
}

// Escape closes the app, like the Home link
const router = useRouter();
// the page behind the card you are looking at, before you open it
watch([here, settled], ([i, ready]) => { if (ready && items.value[i]) ahead(router, items.value[i].to); });

function onKey(e) {
  const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
  if (e.key in keys) { e.preventDefault(); go(current() + keys[e.key]); }
  else if (e.key === 'Home') { e.preventDefault(); go(0); }
  else if (e.key === 'End') { e.preventDefault(); go(Infinity); }
}

// opened at an item (coming back from its page): straight to it; opened
// fresh: focus the list, so a keyboard or a screen reader is already inside the app
async function toItem() {
  await nextTick();
  const li = props.item && listRef()?.querySelector(`[data-key="${CSS.escape(props.item)}"]`);
  if (li) listRef().scrollTop = li.offsetTop;
  if (listRef()) onScroll({ target: listRef() });
  if (!hasActed()) return;
  (li ? li.querySelector('a') : listRef())?.focus({ preventScroll: true });
}
onMounted(toItem);
watch(() => props.item, toItem);
</script>

<style scoped>
.feed {
  position: relative;
  height: 100%;
  --bg: var(--night);
  --fg: var(--foam);
  --pill: var(--fg); /* the pills (main.css), in the app's own ink */
  --pill-on: var(--bg);
  --kick: var(--sky);
  --focus: var(--sky);
  background: var(--bg);
  color: var(--fg);
}

.feed__bar {
  position: absolute;
  inset: 0 0 auto;
  z-index: 2;
  display: flex;
  align-items: center;
  height: calc(var(--top) + 11cqw);
  padding: var(--top) 2.5cqw 0;
  font-family: var(--ios);
  pointer-events: none;
}

/* the bar is glass: what scrolls under it blurs and fades away at its edge */
.feed__bar::before {
  content: '';
  position: absolute;
  inset: 0 0 -4cqw;
  z-index: -1;
  background: linear-gradient(color-mix(in srgb, var(--bg) var(--bar-mix, 78%), transparent) var(--bar-hold, 55%), transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  mask: linear-gradient(#000 var(--bar-hold, 60%), transparent);
}

.feed__home {
  display: flex;
  align-items: center;
  gap: 1cqw;
  min-height: 11cqw;
  padding: 0 2cqw;
  font: 400 4.3cqw/1 var(--ios);
  color: var(--kick);
  pointer-events: auto;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s;
}

.feed__home:active {
  opacity: 0.35;
  transition: none;
}

.feed__home svg {
  width: 2.8cqw;
  height: 4.8cqw;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* the title in the middle of the bar, as on an iPhone */
.feed__app {
  position: absolute;
  left: 50%;
  bottom: 0;
  margin: 0;
  translate: -50% 0;
  line-height: 11cqw;
  font: 600 4.3cqw/11cqw var(--ios);
  letter-spacing: -0.01em;
  color: inherit;
}

.feed__pos {
  position: absolute;
  right: 4.5cqw;
  bottom: 0;
  font: 400 3.6cqw/11cqw var(--ios);
  font-variant-numeric: tabular-nums;
  color: var(--kick);
}

.feed__list {
  position: relative; /* the items' offsetTop is measured from here */
  list-style: none;
  margin: 0;
  padding: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
}

.feed__list::-webkit-scrollbar {
  display: none;
}

.feed__list:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: -4px;
}

.feed__item {
  position: relative;
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: calc(var(--top) + 14cqw) 5.6cqw calc(var(--bottom) + max(7cqw, 28px)); /* the hint fits under the words */
  overflow: hidden;
}

/* moved, not scrolled: the list stays where it is, and a real scroll can take over at any moment */
.feed__item {
  transition: translate 500ms var(--ease-out);
}

.feed--peek .feed__item {
  translate: 0 -12%;
}

.feed__hint {
  position: absolute;
  z-index: 2;
  inset: auto 0 calc(var(--bottom) + 0.4cqw);
  width: fit-content;
  margin: 0 auto;
  padding: 0.8cqw 3cqw;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 78%, transparent); /* the photo looking in may be pale */
  font: 600 max(12px, 3.4cqw)/1.3 var(--ios);
  pointer-events: none;
}

.feed__hint-touch {
  display: none;
}

@media (hover: none) {
  .feed__hint-touch { display: inline; }
  .feed__hint-mouse { display: none; }
}

.hint-leave-active {
  transition: opacity 200ms var(--ease-out);
}

.hint-leave-to {
  opacity: 0;
}

.card {
  display: contents;
}

.card__text {
  z-index: 1;
}

.card__kicker {
  margin: 0 0 2cqw;
  font: 600 max(11px, 2.95cqw)/1.3 var(--font-sans); /* .page-label's (main.css), in the app's colour */
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--kick);
}

.card__title {
  margin: 0 0 2.6cqw;
  font: 650 7.2cqw/1.08 var(--font-sans);
  text-wrap: balance;
  letter-spacing: -0.02em;
  color: inherit;
}

/* the whole card opens it */
.card__title a {
  color: inherit;
}

.card__title a::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}

@media (hover: hover) and (pointer: fine) {
  .feed__item:has(.card__title a:hover) .card__read {
    border-color: var(--pill);
  }
}

/* the whole card is the link, so pressing it anywhere presses its pill */
.feed__item:has(.card__title a:active) .card__read {
  transform: scale(0.97);
  border-color: var(--pill);
}

.card__title a:focus-visible {
  outline: none;
}

.card__title a:focus-visible::after {
  outline: 2px solid var(--focus);
  outline-offset: -6px;
}

.card__lede {
  margin: 0 0 4.1cqw;
  font: 400 max(14px, 4.1cqw)/1.45 var(--font-serif);
  text-wrap: pretty;
  opacity: 0.9;
}

.card__image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Books: warm, the cover large */
.feed--books .card__image {
  align-self: center;
  width: 54%;
  margin: auto 0 5.6cqw;
  aspect-ratio: 2 / 3;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.55);
}

/* Trips: the photo, full bleed */
.feed--trips { --bar-hold: 78%; /* skies are pale: the bar's shade reaches past its words */ }
.feed--trips .card__image {
  position: absolute;
  inset: 0;
}
.feed--trips .card__image::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 35%, rgb(20 24 49 / 0.85) 80%); /* night */
}

/* Notes: text first, on paper; the cover above it */
.feed--notes { --bg: var(--foam); --fg: var(--ink); --kick: var(--navy); --focus: var(--navy); /* paper: navy, as Contact */ }
.feed--notes .feed__item { justify-content: center; }
.feed--notes .card__image,
.feed--notes .card__art { margin: 0 0 5.6cqw; }
.feed--notes .card__image { aspect-ratio: 4 / 3; overflow: hidden; border-radius: 3.6cqw; box-shadow: 0 14px 30px rgb(29 35 51 / 0.2); }

/* Builds: plain and technical; the repository as a window */
.feed--builds .feed__item { justify-content: center; }
.feed--builds .card__art { margin: 0 0 6.2cqw; }
.feed--builds .card__lede { color: var(--on-night-muted); }

/* Me: one place per screen, its year large; its photo above, going into the night the words are on */
.feed--me { --bar-mix: 50%; }
/* no blur: the photo has its own shade there, and Chrome ends a blur over it in a hard line */
.feed--me .feed__bar::before { -webkit-backdrop-filter: none; backdrop-filter: none; }
.feed--me .card__image {
  position: absolute;
  inset: 0 0 26%;
}
.feed--me .card__image::after {
  content: '';
  position: absolute;
  inset: 0 0 -1px;
  background:
    linear-gradient(color-mix(in srgb, var(--bg) 72%, transparent) calc(var(--top) + 8cqw), transparent calc(var(--top) + 22cqw)), /* under the bar's words: skies are pale */
    linear-gradient(transparent 65%, var(--bg));
}
/* the words bring their own shade, however far up a short screen pushes them */
.feed--me .card__text {
  margin: 0 -5.6cqw;
  padding: 12cqw 5.6cqw 0;
  background: linear-gradient(transparent, color-mix(in srgb, var(--bg) 72%, transparent) 14cqw, var(--bg) 40cqw);
}

/* whose photo it is, when it isn't his: its links lie over the card's own */
.card__credit {
  margin: 3cqw 0 0;
  font: 400 max(11px, 2.95cqw)/1.4 var(--font-sans);
  color: var(--on-night-muted);
}

.card__credit a {
  position: relative;
  z-index: 2;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.card__credit a:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
.feed--me .card__kicker { font: 650 16.4cqw/1 var(--font-sans); letter-spacing: -0.03em; text-transform: none; }

/* Trips and Me: each photo settles from a little closer as it comes to rest,
   tied to the swipe itself; at rest it is as it was */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .feed--trips .feed__item,
    .feed--me .feed__item {
      view-timeline: --screen block;
    }

    .feed--trips .card__image img,
    .feed--me .card__image img {
      transform-origin: 50% 100%; /* grows up and out, never down over the words */
      animation: settle-photo linear both;
      animation-timeline: --screen;
    }
  }
}

@keyframes settle-photo {
  0%, 100% { transform: scale(1.12); }
  50% { transform: none; }
}

/* Books' profile: the shelf */
.feed__profile { justify-content: center; }

/* a short window (a phone on its side, a laptop zoomed in): a screen grows to
   hold its words, and the list scrolls freely, so none of them are out of reach */
@media (max-height: 560px) {
  .feed__list {
    scroll-snap-type: none;
  }

  .feed__item {
    height: auto;
    min-height: 100%;
  }

  /* the words take up most of the photo here */
  .feed--trips .card__image::after {
    background: rgb(20 24 49 / 0.72); /* night */
  }
}

/* the end: it says so, and lets you go, in the app's own colours (its bar fades from them) */
.feed__end {
  justify-content: center;
  align-items: flex-start;
}

.feed__end-title {
  margin: 0 0 2cqw;
  font: 650 7.7cqw/1.05 var(--font-sans);
  letter-spacing: -0.02em;
}

.feed__end-line {
  margin: 0 0 6.2cqw;
  font: italic 400 max(14px, 4.35cqw)/1.45 var(--font-serif);
  opacity: 0.78;
}

</style>
