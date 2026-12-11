<template>
  <!-- An app: one thing per screen, swipe or arrow to the next. It ends. -->
  <div class="feed" :class="`feed--${app}`">
    <header class="feed__bar">
      <router-link v-slot="{ href, navigate }" to="/" custom><a class="feed__home" :href="href" @click="navigate">‹ Home</a></router-link>
      <h2 class="feed__app">{{ name }}</h2>
    </header>
    <ol class="feed__list" tabindex="0" :aria-label="`${name}, one at a time. Arrow keys move, Enter opens.`" @keydown="onKey">
      <li v-if="app === 'books'" class="feed__item feed__profile" data-key="__shelf">
        <BooksShelf @open="open($event, { key: '__shelf', to: '/shelf' })" />
      </li>
      <li v-for="(item, i) in items" :key="item.key" class="feed__item" :data-key="item.key">
        <article class="card">
          <picture v-if="item.image" class="card__image">
            <source v-if="item.image.webp" type="image/webp" :srcset="item.image.webp" sizes="(max-width: 640px) 100vw, 360px" />
            <img :src="item.image.src" alt="" :loading="i < 2 ? 'eager' : 'lazy'" decoding="async" />
          </picture>
          <FeedCover v-else-if="item.art" class="card__art" :art="item.art" />
          <div class="card__text">
            <p class="card__kicker">{{ item.kicker }}</p>
            <h3 class="card__title"><a :href="item.to" @click="open($event, item)">{{ item.title }}</a></h3>
            <p v-if="item.lede" class="card__lede">{{ item.lede }}</p>
            <span class="card__read" aria-hidden="true">Read →</span>
          </div>
        </article>
      </li>
      <li class="feed__item feed__end" data-key="__end">
        <p class="feed__end-title">That's all of it.</p>
        <p class="feed__end-line">There's nothing more to scroll here.</p>
        <a class="feed__end-out" :href="list" @click="open($event, { key: '__end', to: list })">Put the phone down</a>
      </li>
    </ol>
  </div>
</template>

<script setup>
import { computed, onMounted, watch, nextTick } from 'vue';
import { APPS, feedItems } from '../../phone/apps.js';
import BooksShelf from './BooksShelf.vue';
import FeedCover from './FeedCover.vue';
import { usingKeyboard } from '../../phone/modality.js';

const props = defineProps({ app: { type: String, required: true }, item: { type: String, default: '' } });
const emit = defineEmits(['read']);

const meta = computed(() => APPS.find((a) => a.id === props.app));
const name = computed(() => meta.value?.name || '');
const list = computed(() => meta.value?.list || '/');
const items = computed(() => feedItems(props.app));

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
// where you are: the item holding focus, or (the list itself focused) before the first
const current = () => {
  const li = document.activeElement?.closest?.('.feed__item');
  return li ? slots().indexOf(li) : -1;
};

function go(to) {
  const all = slots(), i = Math.max(0, Math.min(all.length - 1, to));
  // only the list moves: scrollIntoView would also shift the scene around it
  listRef().scrollTo({ top: all[i].offsetTop, behavior: reduced() ? 'auto' : 'smooth' });
  all[i].querySelector('a')?.focus({ preventScroll: true });
}

function onKey(e) {
  const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
  if (e.key in keys) { e.preventDefault(); go(current() + keys[e.key]); }
  else if (e.key === 'Home') { e.preventDefault(); go(0); }
  else if (e.key === 'End') { e.preventDefault(); go(Infinity); }
}

// opened at an item (coming back from its page): straight to it; opened
// fresh: focus the list, so a keyboard is already inside the app
async function toItem() {
  await nextTick();
  const li = props.item && listRef()?.querySelector(`[data-key="${CSS.escape(props.item)}"]`);
  if (li) listRef().scrollTop = li.offsetTop;
  if (!usingKeyboard()) return;
  (li ? li.querySelector('a') : listRef())?.focus({ preventScroll: true });
}
onMounted(toItem);
watch(() => props.item, toItem);
</script>

<style scoped>
.feed {
  position: relative;
  height: 100%;
  --bg: #1d2333;
  --fg: var(--foam);
  --kick: var(--teal);
  --focus: var(--teal);
  background: var(--bg);
  color: var(--fg);
}

.feed__bar {
  position: absolute;
  inset: 0 0 auto;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px 22px;
  background: linear-gradient(var(--bg), transparent);
  pointer-events: none;
}

.feed__home {
  padding: 8px 4px;
  font: 500 13px/1 var(--font-sans);
  color: inherit;
  pointer-events: auto;
}

.feed__app {
  margin: 0 auto 0 0;
  font: 650 15px/1 var(--font-sans);
  letter-spacing: -0.01em;
  color: inherit;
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
  padding: 64px 22px 34px;
  overflow: hidden;
}

.card {
  display: contents;
}

.card__text {
  z-index: 1;
}

.card__kicker {
  margin: 0 0 8px;
  font: 600 11.5px/1.3 var(--font-sans);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--kick);
}

.card__title {
  margin: 0 0 10px;
  font: 650 28px/1.08 var(--font-sans);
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

.card__title a:focus-visible {
  outline: none;
}

.card__title a:focus-visible::after {
  outline: 2px solid var(--focus);
  outline-offset: -6px;
}

.card__lede {
  margin: 0 0 16px;
  font: 400 16px/1.45 var(--font-serif);
  opacity: 0.9;
}

.card__read {
  display: inline-block;
  padding: 8px 14px;
  border: 1px solid currentColor;
  border-radius: 999px;
  font: 600 12px/1 var(--font-sans);
}

.card__image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Books: warm, the cover large */
.feed--books { --bg: #24160f; --kick: #d9b77a; }
.feed--books .card__image {
  align-self: center;
  width: 54%;
  margin: auto 0 22px;
  aspect-ratio: 2 / 3;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.55);
}
.feed--books .card__title { font-family: var(--font-serif); font-weight: 500; }

/* Trips: the photo, full bleed */
.feed--trips { --bg: #0f1820; --kick: #cfe0ec; }
.feed--trips .card__image {
  position: absolute;
  inset: 0;
}
.feed--trips .card__image::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 40%, rgb(8 14 22 / 0.85));
}

/* Notes: text first, on paper; the cover above it */
.feed--notes { --bg: var(--foam); --fg: var(--ink); --kick: var(--accent2); --focus: var(--navy); }
.feed--notes .feed__item { justify-content: center; }
.feed--notes .card__image,
.feed--notes .card__art { margin: 0 0 22px; }
.feed--notes .card__image { aspect-ratio: 4 / 3; overflow: hidden; border-radius: 14px; box-shadow: 0 14px 30px rgb(29 35 51 / 0.2); }
.feed--notes .card__title { font: 500 32px/1.1 var(--font-serif); letter-spacing: -0.01em; }
.feed--notes .card__lede { font-size: 18px; }

/* Builds: plain and technical; the repository as a window */
.feed--builds { --bg: #1d2333; --kick: var(--teal); }
.feed--builds .feed__item { justify-content: center; }
.feed--builds .card__art { margin: 0 0 24px; }
.feed--builds .card__lede { color: #c9cfdb; font-family: var(--font-sans); font-size: 15px; }

/* Me: one place per screen, its year large */
.feed--me { --bg: #3d5f8f; --kick: var(--foam); }
.feed--me { --bg: #141831; }
.feed--me .card__kicker { font: 650 64px/1 var(--font-sans); letter-spacing: -0.03em; text-transform: none; }

/* Books' profile: the shelf */
.feed__profile { justify-content: center; }

/* the end: it says so, and lets you go */
.feed__end {
  justify-content: center;
  align-items: flex-start;
  background: var(--foam);
  color: var(--ink);
}

.feed__end-title {
  margin: 0 0 8px;
  font: 650 30px/1.05 var(--font-sans);
  letter-spacing: -0.02em;
}

.feed__end-line {
  margin: 0 0 24px;
  font: italic 400 17px/1.45 var(--font-serif);
  color: var(--muted);
}

.feed__end-out {
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--navy);
  color: var(--foam);
  font: 600 14px/1 var(--font-sans);
  transition: transform 160ms var(--ease-out);
}

.feed__end-out:active {
  transform: scale(0.97);
}
</style>
