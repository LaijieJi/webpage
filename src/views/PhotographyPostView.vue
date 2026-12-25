<template>
  <div class="story-wrap">
    <article class="story" v-if="entry">
      <div class="story__photo" :data-trip="route.params.slug">
        <ResponsiveImg
          :src="media.image"
          :webp="media.webp"
          :blur="media.blur"
          :ratio="media.ratio"
          :alt="entry.frontmatter.title"
          :sizes="`${TRIP_ON_PHONE}, (max-width: 1100px) 92vw, 1000px`"
          priority
        />
      </div>

      <header class="page-head story__head">
        <p class="page-label">{{ placeOf(entry) }} | {{ dateShort(entry.frontmatter.date) }}</p>
        <h1 class="page-title">{{ entry.frontmatter.title }}</h1>
        <p v-if="entry.frontmatter.excerpt" class="page-lede">{{ asSentence(entry.frontmatter.excerpt) }}</p>
      </header>

      <div class="panel-cols">
        <div class="panel-main">
          <component :is="entry.component" class="prose story__body" />
          <EntryEnd ask="Something here you want to talk about? Write to me." :title="entry.frontmatter.title" :sides="neighbours" label="Neighbouring trips" />
        </div>

        <!-- the place and the date are over the title already -->
        <aside v-if="igHref" class="panel-side story__facts" aria-label="About this trip">
          <a v-if="igHref" class="story__ig link" :href="igHref" target="_blank" rel="noreferrer">See it on Instagram →</a>
        </aside>
      </div>

    </article>

    <NotFound
      v-else
      title="That trip isn't here."
      lede="Every trip is in Trips."
      :links="[{ to: '/trips', label: 'Trips' }]"
    />
  </div>
</template>

<script setup>
import { TRIP_ON_PHONE } from '../data/media.js';
import { computed } from 'vue';
import { useHead } from '@unhead/vue';
import { useRoute } from 'vue-router';
import entries, { getPhotoEntryBySlug } from '../data/photography.js';
import ResponsiveImg from '../components/ResponsiveImg.vue';
import NotFound from '../components/NotFound.vue';
import EntryEnd from '../components/EntryEnd.vue';
import { dateShort } from '../data/dates.js';
import { asSentence } from '../data/text.js';
import { mediaFor } from '../data/photoMedia.js';
import { useSeo, pageUrl, SITE_URL } from '../composables/useSeo.js';

const route = useRoute();
const entry = computed(() => getPhotoEntryBySlug(route.params.slug));
const media = computed(() => mediaFor(route.params.slug));

// Entries are newest first: the earlier trip is the next one along.
const neighbours = computed(() => {
  const i = entries.findIndex((e) => e.slug === route.params.slug);
  if (i === -1) return [];
  return [
    entries[i + 1] && { dir: 'earlier', to: `/trips/${entries[i + 1].slug}`, title: entries[i + 1].frontmatter.title },
    entries[i - 1] && { dir: 'later', to: `/trips/${entries[i - 1].slug}`, title: entries[i - 1].frontmatter.title }
  ].filter(Boolean);
});

if (entry.value) {
  const fm = entry.value.frontmatter;
  const path = `/trips/${route.params.slug}`;
  const url = pageUrl(path);
  // The story's lead photograph is its share image too.
  const image = new URL(media.value.image, SITE_URL).href;
  const published = fm.date ? new Date(fm.date).toISOString().slice(0, 10) : undefined;
  const laijie = { '@type': 'Person', name: 'Laijie Ji', url: pageUrl('/') };
  useSeo({
    title: `${fm.title} - Laijie Ji`,
    description: fm.excerpt || '',
    path,
    type: 'article',
    image,
    meta: published ? [{ property: 'article:published_time', content: published }] : [],
    ld: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: fm.title,
        description: fm.excerpt || undefined,
        datePublished: published,
        url,
        mainEntityOfPage: url,
        image: { '@type': 'ImageObject', url: image, creator: laijie, creditText: 'Laijie Ji' },
        author: laijie,
        publisher: laijie
      }
    ]
  });
}
// the paper takes a little of the photo's colour, no darker than the site's own, so
// every text on it keeps its contrast; on the root, so it reaches the window's edges
if (media.value.hue) {
  const tint = `color-mix(in oklab, var(--foam) 74%, oklch(0.93 0.055 ${media.value.hue}))`;
  useHead({ htmlAttrs: { style: `--paper: ${tint}; --panel-paper: ${tint}; --mat: ${tint}` } });
}

const igHref = computed(() => {
  const id = entry.value?.frontmatter?.instagramPostId;
  return id ? `https://www.instagram.com/p/${id}/` : null;
});

// Place labels carry a short year ("Praha | ’26"); the date is beside it already.
const placeOf = (e) => (mediaFor(e.slug).place || e.frontmatter.title).split(' | ')[0];
</script>

<style scoped>
/* the photo across the frame, as it is: no mount, no tilt */
.story__photo {
  overflow: hidden;
  border-radius: 2px;
}

.story__photo :deep(img) {
  width: 100%;
  max-height: 62vh;
  object-fit: cover;
  display: block;
}

.story__head {
  margin-top: var(--space-block);
}

/* the body is .prose (main.css) */
.story__ig {
  display: inline-block;
}

@media (max-width: 900px) {
  .story__facts {
    order: -1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }
}

</style>
