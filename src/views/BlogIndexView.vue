<template>
  <!-- Entries by year, newest first; what he reads next beside them.
       Everything is on the page; nothing waits for a hover. -->
  <div class="journal">
    <header class="page-head">
      <p class="page-label">the living room</p>
      <h1 class="page-title">The Journal</h1>
      <p class="page-lede">What I thought of the books I've read, and a few posts about other things.</p>
    </header>

    <div class="panel-cols">
    <div class="panel-main">
    <div class="tabs" role="group" aria-label="Show entries">
      <button
        v-for="s in SHELVES"
        :key="s.id"
        type="button"
        class="tab"
        :aria-pressed="shelf === s.id"
        @click="pickShelf(s.id)"
      >
        {{ s.id }} <span class="tab__n">{{ counts[s.id] }}</span>
      </button>
    </div>

    <section v-for="y in years" :key="y.year" class="page" :aria-labelledby="`y${y.year}`">
      <h2 :id="`y${y.year}`" class="page__year">{{ y.year }}</h2>
      <ol class="page__lines">
        <li v-for="post in y.posts" :key="post.slug" class="line">
          <router-link class="line__link" :to="`/blog/${post.slug}`">
            <span class="line__by">{{ cardByline(post) }}</span>
            <span class="line__title">{{ cardTitle(post) }}</span>
          </router-link>
          <span class="line__meta">
            {{ cardStamp(post) }} | {{ post.readingTime }} min<template v-if="post.frontmatter.rating"> | {{ post.frontmatter.rating }}/5</template>
          </span>
          <p v-if="post.frontmatter.excerpt" class="line__excerpt">{{ post.frontmatter.excerpt }}</p>
        </li>
      </ol>
    </section>

    </div>

    <aside class="panel-side">
    <section class="next">
      <h2 class="page-label">Reading next</h2>
      <p>
        <template v-for="(book, i) in readingList" :key="book.title">
          <em>{{ book.title }}</em>, {{ book.author }}<template v-if="i < readingList.length - 1"> | </template>
        </template>
      </p>
      <router-link class="next__shelf" to="/shelf">everything I've read, on the shelf →</router-link>
    </section>
    </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import posts, { cardByline, cardTitle, cardStamp } from '../data/posts.js';
import { readingList } from '../data/books.js';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'The Journal - Laijie Ji',
  description: 'Book reviews, and a few posts about other things.',
  path: '/blog'
});

const route = useRoute();
const router = useRouter();

// Everything, the book reviews, or the rest.
const SHELVES = [
  { id: 'all', has: () => true },
  { id: 'books', has: (post) => post.frontmatter.tags.includes('books') },
  { id: 'life', has: (post) => !post.frontmatter.tags.includes('books') }
];
const counts = Object.fromEntries(SHELVES.map((s) => [s.id, posts.filter(s.has).length]));
const shelfOf = (id) => SHELVES.find((s) => s.id === id) || SHELVES[0];

// Always 'all' while prerendering and hydrating; a ?shelf= link applies once
// mounted, so the static HTML and the first client render agree.
const shelf = ref('all');
function pickShelf(id) {
  shelf.value = id;
  router.replace({ query: id === 'all' ? {} : { shelf: id } });
}
onMounted(() => { shelf.value = shelfOf(route.query.shelf).id; });

// posts are newest first; a page per year
const years = computed(() => posts.filter(shelfOf(shelf.value).has).reduce((out, post) => {
  const year = new Date(post.frontmatter.date).getFullYear();
  if (out.at(-1)?.year !== year) out.push({ year, posts: [] });
  out.at(-1).posts.push(post);
  return out;
}, []));
</script>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 28px;
}

/* paper toggles: the one that is on gets the ink border and a touch of gold */
.tab {
  min-height: 44px;
  padding: 0 16px;
  font: 400 14px/1 var(--font-mono);
  color: var(--panel-ink);
  background: transparent;
  border: 1px solid rgb(42 35 48 / 0.25);
  border-radius: 3px;
  cursor: pointer;
  transition: transform 160ms var(--ease-out);
}

.tab:active {
  transform: scale(0.97);
}

.tab[aria-pressed='true'] {
  border-color: var(--panel-ink);
  background: rgb(184 155 94 / 0.18);
}

.tab__n {
  font-size: 12px;
  color: var(--panel-faint);
}

/* a year: its number in the margin, its entries beside it */
.page {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 0 16px;
  padding: 4px 0 20px;
  border-top: 1px solid rgb(42 35 48 / 0.15);
}

.page__year {
  margin: 18px 0 0;
  font: 400 13px/1 var(--font-mono);
  color: var(--panel-faint);
}

.page__lines {
  list-style: none;
  margin: 0;
  padding: 0;
}

.line {
  padding: 14px 0 16px;
}

.line + .line {
  border-top: 1px solid rgb(42 35 48 / 0.08);
}

.line__link {
  display: block;
  color: var(--panel-ink);
  text-decoration: none;
}

.line__by {
  display: block;
  font: 400 12px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

.line__title {
  font: 500 22px/1.3 var(--font-serif);
  text-decoration: underline;
  text-decoration-color: rgb(42 35 48 / 0.3);
  text-underline-offset: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .line__link:hover .line__title {
    text-decoration-color: currentColor;
  }
}

.line__meta {
  display: block;
  margin-top: 4px;
  font: 400 13px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

.line__excerpt {
  margin-top: 8px;
  font: 400 16px/1.6 var(--font-serif);
}

.next {
  font: 400 15px/1.6 var(--font-serif);
  color: var(--panel-ink);
}

.next__shelf {
  display: inline-block;
  padding: 10px 0;
  font: 400 13px/1.5 var(--font-mono);
  color: var(--panel-ink);
}

@media (max-width: 560px) {
  .page {
    grid-template-columns: minmax(0, 1fr);
  }

  .page__year {
    margin-top: 14px;
  }
}
</style>
