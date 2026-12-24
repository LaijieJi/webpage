<template>
  <!-- One frame from each trip, in the order the trips happened. -->
  <div class="photos">
    <header class="page-head">
      <p class="page-label">{{ frames.length }} trips</p>
      <h1 class="page-title">Trips</h1>
      <p class="page-lede">One frame from each trip.</p>
    </header>

    <ol class="table">
      <li v-for="(entry, i) in frames" :key="entry.slug" class="print">
        <router-link class="print__link" :data-trip="entry.slug" :to="`/trips/${entry.slug}`">
          <ResponsiveImg
            :src="mediaFor(entry.slug).image"
            :webp="mediaFor(entry.slug).webp"
            :blur="mediaFor(entry.slug).blur"
            ratio="4 / 3"
            cover
            alt=""
            :sizes="`${TRIP_ON_PHONE}, (max-width: 900px) 46vw, 340px`"
            :eager="i < 2"
          />
          <span class="print__cap">
            <b class="item-title item-title--small">{{ entry.frontmatter.title }}</b>
            <span>{{ placeOf(entry) }} | {{ dateShort(entry.frontmatter.date) }}</span>
          </span>
        </router-link>
      </li>
    </ol>

    <a class="photos__ig link" href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">More photos on Instagram →</a>
  </div>
</template>

<script setup>
import { TRIP_ON_PHONE } from '../data/media.js';
import entries from '../data/photography.js';
import { mediaFor } from '../data/photoMedia.js';
import ResponsiveImg from '../components/ResponsiveImg.vue';
import { dateShort } from '../data/dates.js';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Trips - Laijie Ji',
  description: 'One frame from each trip.',
  path: '/trips'
});

// newest trip first, as on the phone
const frames = entries;


// Place labels carry a short year ("Trieste | ’26"); the caption gives the full date.
const placeOf = (entry) => (mediaFor(entry.slug).place || entry.frontmatter.title).split(' | ')[0];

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
  border: 1px solid var(--line);
  border-radius: 2px;
}

.print__cap {
  display: block;
  padding: 10px 0 0;
}

.print__cap b {
  display: block;
  margin-bottom: 4px;
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 4px;
  transition: text-decoration-color var(--transition);
}

@media (hover: hover) and (pointer: fine) {
  .print__link:hover .print__cap b {
    text-decoration-color: currentColor;
  }
}

.print__cap span {
  font: 400 13px/1.4 var(--font-sans);
  color: var(--faint);
}

.photos__ig {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: var(--space-block);
  font: 400 14px/1 var(--font-sans);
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
