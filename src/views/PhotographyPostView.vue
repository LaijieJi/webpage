<template>
  <div class="story-wrap">
    <article class="story" v-if="entry">
      <router-link class="story__back" to="/photography">← all photographs</router-link>

      <div class="story__photo">
        <ResponsiveImg
          :src="media.image"
          :webp="media.webp"
          :ratio="media.ratio"
          :alt="entry.frontmatter.title"
          sizes="(max-width: 1100px) 92vw, 1000px"
          priority
        />
      </div>

      <header class="page-head story__head">
        <h1 class="page-title">{{ entry.frontmatter.title }}</h1>
        <p v-if="entry.frontmatter.excerpt" class="page-lede">{{ entry.frontmatter.excerpt }}</p>
      </header>

      <div class="panel-cols">
        <div class="panel-main">
          <component :is="entry.component" class="story__body" />
        </div>

        <aside class="panel-side story__facts" aria-label="About this trip">
          <p class="story__place">{{ media.place || entry.frontmatter.title }}</p>
          <p>{{ dateLong(entry.frontmatter.date) }}</p>
          <a v-if="igHref" class="story__ig" :href="igHref" target="_blank" rel="noreferrer">See it on Instagram →</a>
        </aside>
      </div>

      <!-- the trips either side of this one -->
      <nav v-if="neighbours.length" class="story__filed" aria-label="Neighbouring trips">
        <router-link
          v-for="side in neighbours"
          :key="side.dir"
          class="trip"
          :class="`trip--${side.dir}`"
          :to="`/photography/${side.entry.slug}`"
        >
          <ResponsiveImg
            :src="mediaFor(side.entry.slug).image"
            :webp="mediaFor(side.entry.slug).webp"
            ratio="3 / 2"
            cover
            alt=""
            sizes="300px"
          />
          <span class="trip__dir">{{ side.dir }}</span>
          <span class="trip__title">{{ side.entry.frontmatter.title }}</span>
        </router-link>
      </nav>
    </article>

    <article class="story story--missing" v-else>
      <router-link class="story__back" to="/photography">← all photographs</router-link>
      <h1 class="page-title">That trip isn't here.</h1>
      <p class="page-lede">Every trip is on the photographs page.</p>
    </article>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import entries, { getPhotoEntryBySlug } from '../data/photography.js';
import ResponsiveImg from '../components/ResponsiveImg.vue';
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
    entries[i + 1] && { dir: 'earlier', entry: entries[i + 1] },
    entries[i - 1] && { dir: 'later', entry: entries[i - 1] }
  ].filter(Boolean);
});

if (entry.value) {
  const fm = entry.value.frontmatter;
  const path = `/photography/${route.params.slug}`;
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
const igHref = computed(() => {
  const id = entry.value?.frontmatter?.instagramPostId;
  return id ? `https://www.instagram.com/p/${id}/` : null;
});

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function dateLong(value) {
  const d = value ? new Date(value) : new Date();
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
</script>

<style scoped>
.story__back {
  display: inline-block;
  margin-bottom: 20px;
  font: 400 12px/1 var(--font-mono);
  color: var(--muted);
}

@media (hover: hover) and (pointer: fine) {
  .story__back:hover {
    color: var(--accent);
  }
}

/* the photo across the frame, as it is: no mount, no tilt */
.story__photo {
  overflow: hidden;
  border-radius: 2px;
}

.story__photo :deep(img) {
  width: 100%;
  display: block;
}

.story__head {
  margin-top: 36px;
}

.story__body {
  display: block;
  font: 400 18px/1.68 var(--font-serif);
  color: var(--ink);
}

.story__body :deep(p) {
  margin: 0 0 18px;
}

.story__body :deep(h2),
.story__body :deep(h3) {
  font-family: var(--font-serif);
  font-weight: 500;
  margin: 30px 0 12px;
  color: var(--ink);
}

.story__body :deep(h2) { font-size: 23px; }
.story__body :deep(h3) { font-size: 19px; }

.story__body :deep(img) {
  margin: 24px 0;
  border: 1px solid var(--line);
}

.story__body :deep(ul),
.story__body :deep(ol) {
  margin: 0 0 18px;
  padding-left: 1.4em;
}

.story__body :deep(a) {
  color: var(--accent);
  border-bottom: 1px solid var(--line);
}

.story__facts p {
  margin: 0 0 4px;
}

.story__place {
  font-weight: 500;
  color: var(--ink);
}

.story__ig {
  display: inline-block;
  margin-top: 12px;
  color: var(--accent);
  border-bottom: 1px solid var(--line);
}

.story__filed {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 260px));
  justify-content: space-between;
  gap: 22px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.trip {
  display: grid;
  gap: 4px;
  align-content: start;
  color: var(--ink);
}

.trip--later {
  grid-column: 2;
  text-align: right;
}

.trip :deep(.rimg) {
  overflow: hidden;
  margin-bottom: 8px;
  border-radius: 2px;
}

.trip__dir {
  font: 500 11px/1 var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--faint);
}

.trip__title {
  font: 400 18px/1.25 var(--font-serif);
}

@media (hover: hover) and (pointer: fine) {
  .trip:hover .trip__title {
    color: var(--accent);
  }
}

@media (max-width: 900px) {
  .story__facts {
    order: -1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }

  .story__ig {
    margin-top: 0;
  }
}

@media (max-width: 560px) {
  .story__filed {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .trip__title {
    font-size: 16px;
  }
}
</style>
