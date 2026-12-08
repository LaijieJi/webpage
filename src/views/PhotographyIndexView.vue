<template>
  <!-- Prints from the camera on the console, laid out on the table in the
       order the trips happened. -->
  <div class="photos">
    <header class="photos__head">
      <h1 class="photos__title">Photographs</h1>
      <p class="photos__lede">One frame from each trip.</p>
    </header>

    <ol class="table">
      <li v-for="(entry, i) in frames" :key="entry.slug" class="print" :style="{ '--tilt': `${tiltOf(entry.slug)}deg` }">
        <router-link class="print__link" :to="`/photography/${entry.slug}`">
          <ResponsiveImg
            :src="mediaFor(entry.slug).image"
            :webp="mediaFor(entry.slug).webp"
            :ratio="mediaFor(entry.slug).ratio"
            alt=""
            sizes="(max-width: 640px) 88vw, 300px"
            :eager="i < 2"
          />
          <span class="print__cap">
            <b>{{ entry.frontmatter.title }}</b>
            <span>{{ placeOf(entry) }}, {{ dateLong(entry.frontmatter.date) }}</span>
          </span>
        </router-link>
      </li>
    </ol>

    <a class="photos__ig" href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">More photos on Instagram →</a>
  </div>
</template>

<script setup>
import entries from '../data/photography.js';
import { mediaFor } from '../data/photoMedia.js';
import ResponsiveImg from '../components/ResponsiveImg.vue';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Photography - Laijie Ji',
  description: 'Photographs - one frame from each trip.',
  path: '/photography'
});

// oldest trip first, as they happened
const frames = [...entries].reverse();

// each print lies a little crooked, always the same way (±1.5°)
const tiltOf = (slug) => ((([...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 31) - 15) / 10);

// Place labels carry a short year ("Trieste · ’26"); the caption gives the full date.
const placeOf = (entry) => (mediaFor(entry.slug).place || entry.frontmatter.title).split(' · ')[0];
const dateLong = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<style scoped>
.photos__title {
  font: 400 clamp(40px, 6vw, 56px) / 1 var(--font-serif);
}

.photos__lede {
  font: italic 400 19px/1.5 var(--font-serif);
  margin: 12px 0 32px;
}

.table {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 36px 28px;
}

.print__link {
  display: block;
  padding: 10px 10px 0;
  background: #fbf8f1;
  color: var(--panel-ink);
  text-decoration: none;
  box-shadow: 0 1px 2px rgb(42 35 48 / 0.25), 0 10px 24px -12px rgb(42 35 48 / 0.45);
  rotate: var(--tilt);
  transition: rotate 0.25s var(--ease-out), translate 0.25s var(--ease-out);
}

.print__link:hover,
.print__link:focus-visible {
  rotate: 0deg;
  translate: 0 -4px;
}

.print__cap {
  display: block;
  padding: 10px 2px 14px;
}

.print__cap b {
  display: block;
  font: 500 17px/1.3 var(--font-serif);
}

.print__cap span {
  font: 400 13px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

.photos__ig {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 32px;
  font: 400 14px/1 var(--font-mono);
  color: var(--panel-ink);
}

@media (prefers-reduced-motion: reduce) {
  .print__link {
    rotate: none;
    transition: none;
  }

  .print__link:hover,
  .print__link:focus-visible {
    translate: none;
  }
}
</style>
