<template>
  <!-- One frame from each trip, in the order the trips happened. -->
  <div class="photos">
    <header class="page-head">
      <p class="page-label">the camera</p>
      <h1 class="page-title">Photographs</h1>
      <p class="page-lede">One frame from each trip.</p>
    </header>

    <ol class="table">
      <li v-for="(entry, i) in frames" :key="entry.slug" class="print">
        <router-link class="print__link" :to="`/photography/${entry.slug}`">
          <ResponsiveImg
            :src="mediaFor(entry.slug).image"
            :webp="mediaFor(entry.slug).webp"
            :ratio="mediaFor(entry.slug).ratio"
            alt=""
            sizes="(max-width: 560px) 92vw, (max-width: 900px) 46vw, 340px"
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


// Place labels carry a short year ("Trieste | ’26"); the caption gives the full date.
const placeOf = (entry) => (mediaFor(entry.slug).place || entry.frontmatter.title).split(' | ')[0];
const dateLong = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<style scoped>
/* plain prints: the picture and its caption, three to a row where there is room */
.table {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 28px;
}

.print__link {
  display: block;
  color: var(--panel-ink);
  text-decoration: none;
}

.print__link :deep(img) {
  border: 1px solid rgb(42 35 48 / 0.15);
  border-radius: 2px;
}

.print__cap {
  display: block;
  padding: 10px 0 0;
}

.print__cap b {
  display: block;
  font: 500 17px/1.3 var(--font-serif);
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .print__link:hover .print__cap b {
    text-decoration-color: currentColor;
  }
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

@media (max-width: 900px) {
  .table {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .table {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
