<template>
  <!-- The notes, by year, newest first. The book reviews live in Books. -->
  <div class="journal">
    <header class="page-head">
      <p class="page-label">{{ notes.length }} notes</p>
      <h1 class="page-title">Notes</h1>
      <p class="page-lede">A few posts about things other than books.</p>
    </header>

    <section v-for="y in years" :key="y.year" class="page" :aria-labelledby="`y${y.year}`">
      <h2 :id="`y${y.year}`" class="page__year meta-label">{{ y.year }}</h2>
      <ol class="page__lines">
        <li v-for="post in y.posts" :key="post.slug" class="line">
          <router-link class="line__link" :to="postPath(post)">
            <span class="meta-label">{{ cardKicker(post) }}</span>
            <span class="line__title item-title">{{ cardTitle(post) }}</span>
          </router-link>
          <span class="line__meta">
            {{ cardStamp(post) }} | {{ post.readingTime }} min
          </span>
          <p v-if="post.frontmatter.excerpt" class="line__excerpt">{{ asSentence(post.frontmatter.excerpt) }}</p>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup>
import posts, { cardKicker, cardTitle, cardStamp } from '../data/posts.js';
import { asSentence } from '../data/text.js';
import { postPath } from '../data/paths.js';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Notes - Laijie Ji',
  description: 'A few posts about things other than books.',
  path: '/notes'
});

// posts are newest first; the reviews are in Books. A page per year.
const notes = posts.filter((post) => !post.frontmatter.book);
const years = notes.reduce((out, post) => {
  const year = new Date(post.frontmatter.date).getFullYear();
  if (out.at(-1)?.year !== year) out.push({ year, posts: [] });
  out.at(-1).posts.push(post);
  return out;
}, []);
</script>

<style scoped>
/* a year: its number in the margin, its entries beside it */
.page {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 0 16px;
  padding: 4px 0 20px;
  border-top: 1px solid var(--line);
}

.page__year {
  margin: 18px 0 0;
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
  border-top: 1px solid var(--line);
}

.line__link {
  display: grid;
  gap: 6px;
}

.line__title {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: var(--line-strong);
  text-underline-offset: 0.22em;
  transition: text-decoration-color var(--transition);
}

@media (hover: hover) and (pointer: fine) {
  .line__link:hover .line__title {
    text-decoration-color: currentColor;
  }
}

.line__meta {
  display: block;
  margin-top: 6px;
  font: 400 13px/1.4 var(--font-sans);
  color: var(--faint);
}

.line__excerpt {
  margin-top: 8px;
  font: 400 16px/1.6 var(--font-serif);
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
