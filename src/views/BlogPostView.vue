<template>
  <div class="post-page">
    <article class="post" :class="{ 'post--garage': post.frontmatter.variant === 'garage' }" v-if="post">
      <header class="page-head">
        <p class="page-label">{{ cardKicker(post) }}</p>
        <h1 class="page-title">{{ cardTitle(post) }}</h1>
        <p v-if="post.frontmatter.excerpt" class="page-lede">{{ post.frontmatter.excerpt }}</p>
      </header>

      <div class="panel-cols">
        <div class="panel-main">
          <component :is="post.component" class="prose post__body" />

          <p class="post__reply">{{ replyAsk }} <a class="link" :href="replyHref">contact@laijie.dev</a></p>

          <nav v-if="newer || older" class="post__filed" aria-label="Neighbouring entries">
            <router-link v-for="side in neighbours" :key="side.dir" class="filed" :to="`/blog/${side.post.slug}`">
              <span class="meta-label">{{ side.dir }}</span>
              <span class="filed__title item-title item-title--small">{{ cardTitle(side.post) }}</span>
            </router-link>
          </nav>
        </div>

        <!-- the facts beside the text: on phones they come first, in one short block -->
        <aside class="panel-side post__facts" aria-label="About this entry">
          <img v-if="cover" class="post__cover" :src="cover" :alt="`Cover of ${cardTitle(post)}`" width="112" height="168" />
          <p class="post__fact-lines">
            <span><time :datetime="isoDate">{{ cardStamp(post) }}</time></span>
            <span>{{ post.readingTime }} min read</span>
            <span v-if="genre">{{ genre }}</span>
          </p>
        </aside>
      </div>
    </article>

    <NotFound
      v-else
      title="We couldn't find that entry."
      lede="It may have been renamed. Every entry is in the journal."
      :links="[{ to: '/blog', label: 'The journal' }]"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getPostBySlug, getAdjacentPosts, cardKicker, cardTitle, cardGenre, cardStamp } from '../data/posts.js';
import NotFound from '../components/NotFound.vue';
import { coverFor } from '../data/covers.js';
import { useSeo, pageUrl, SITE_URL, OG_CARD_SIZE } from '../composables/useSeo.js';

const route = useRoute();
const post = computed(() => getPostBySlug(route.params.slug));
const adjacent = computed(() => getAdjacentPosts(route.params.slug));
const newer = computed(() => adjacent.value.newer);
const older = computed(() => adjacent.value.older);
const neighbours = computed(() => [
  older.value && { dir: 'earlier', post: older.value },
  newer.value && { dir: 'later', post: newer.value }
].filter(Boolean));

const genre = computed(() => (post.value ? cardGenre(post.value) : ''));
const cover = computed(() => coverFor(post.value?.slug));

const replyAsk = computed(() =>
  post.value?.frontmatter.book
    ? 'Read it too, or saw it differently? Write to me.'
    : 'Something here you want to talk about? Write to me.'
);
const replyHref = computed(() =>
  post.value ? `mailto:contact@laijie.dev?subject=${encodeURIComponent(`Re: ${cardTitle(post.value)}`)}` : undefined
);
const isoDate = computed(() => {
  const time = post.value && Date.parse(post.value.frontmatter.date);
  return time ? new Date(time).toISOString().slice(0, 10) : undefined;
});

// The view is keyed by route.path in App.vue, so setup re-runs per slug.
if (post.value) {
  const fm = post.value.frontmatter;
  const path = `/blog/${route.params.slug}`;
  const url = pageUrl(path);
  // The entry's catalogue card, rendered at build time (scripts/og-cards.js).
  const image = `${SITE_URL}/og/blog/${route.params.slug}.png`;
  // YAML parses unquoted dates into Date objects; normalize to yyyy-mm-dd.
  const published = fm.date ? new Date(fm.date).toISOString().slice(0, 10) : undefined;
  const laijie = { '@type': 'Person', name: 'Laijie Ji', url: pageUrl('/') };

  const ld = fm.book
    ? {
        '@context': 'https://schema.org',
        '@type': 'Review',
        name: `${fm.book} review`,
        itemReviewed: {
          '@type': 'Book',
          name: fm.book,
          author: fm.bookAuthor.split(',').map((name) => ({ '@type': 'Person', name: name.trim() }))
        },
        ...(fm.rating && {
          reviewRating: { '@type': 'Rating', ratingValue: fm.rating, bestRating: 5, worstRating: 1 }
        }),
        reviewBody: fm.excerpt,
        datePublished: published,
        url,
        mainEntityOfPage: url,
        image,
        author: laijie,
        publisher: laijie
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: fm.title,
        description: fm.excerpt,
        datePublished: published,
        url,
        mainEntityOfPage: url,
        image,
        author: laijie,
        publisher: laijie
      };

  useSeo({
    // "<Book> review" front-loads what people actually search for.
    title: fm.book ? `${fm.book} review - Laijie Ji` : `${fm.title} - Laijie Ji`,
    description: fm.excerpt,
    path,
    type: 'article',
    image,
    imageSize: OG_CARD_SIZE,
    meta: published ? [{ property: 'article:published_time', content: published }] : [],
    ld: [ld]
  });
}

</script>

<style scoped>
/* the body is .prose (main.css); what is particular to a post follows */
.post__reply {
  margin: 48px 0 0;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  font: italic 400 18px/1.5 var(--font-serif);
  color: var(--muted);
}

.post__reply a {
  font-style: normal;
}

.post__filed {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  margin-top: 32px;
}

.filed {
  display: grid;
  gap: 6px;
  max-width: 45%;
}

.filed:last-child:not(:first-child) {
  text-align: right;
}

@media (hover: hover) and (pointer: fine) {
  .filed:hover .filed__title {
    color: var(--accent);
  }
}

.post__fact-lines span {
  display: block;
  margin: 0 0 4px;
}

.post__cover {
  display: block;
  width: 112px;
  height: auto;
  margin-bottom: 16px;
  border: 1px solid var(--line);
}

@media (max-width: 900px) {
  /* the facts first, the cover beside them in one line, then the text */
  .post__facts {
    order: -1;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .post__cover {
    width: 56px;
    margin: 0;
  }

  .post__fact-lines span {
    display: inline;
  }

  .post__fact-lines span + span::before {
    content: ' | ';
  }
}

@media (max-width: 560px) {
  .post__filed {
    flex-direction: column;
  }

  .filed {
    max-width: none;
  }

  .filed:last-child:not(:first-child) {
    text-align: left;
  }
}

/* ---- Garage variant: Soul Red for its links, and its plate as one plain line of facts ---- */
.post--garage {
  --accent: var(--garage);
  --accent2: #7d1417;
}

.post__body :deep(.plate) {
  margin: 0 0 32px;
  padding: 0 0 20px;
  border-bottom: 1px solid var(--line);
}

.post__body :deep(.plate__eyebrow) {
  margin-bottom: 8px;
  font: 600 11.5px/1.3 var(--font-sans);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--garage);
}

.post__body :deep(.plate__odo) {
  display: inline;
  font: 500 15px/1.6 var(--font-mono);
  color: var(--ink);
}

.post__body :deep(.plate__digit),
.post__body :deep(.plate__sep) {
  display: inline;
}

.post__body :deep(.plate__unit) {
  margin-left: 4px;
  font-size: 12px;
  color: var(--muted);
}

.post__body :deep(.plate__specs) {
  font: 400 13px/1.6 var(--font-mono);
  color: var(--muted);
  margin-top: 4px;
}

.post__body :deep(.plate__swatch) {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--garage);
  vertical-align: middle;
  margin: 0 5px 2px 0;
}
</style>
