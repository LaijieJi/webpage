<template>
  <!-- The home of the site read as a normal website: who he is, what is new,
       and where everything is. The phone is the other one ("/"). -->
  <div>
    <header class="page-head">
      <h1 class="page-title">Laijie Ji</h1>
      <p class="page-lede">Software developer in Valencia, working through a master's in AI at the UPV.</p>
    </header>

    <section class="block" aria-labelledby="latest">
      <h2 id="latest" class="meta-label">Latest</h2>
      <ul class="rows">
        <li v-for="e in latest" :key="e.to" class="row">
          <router-link class="row__link item-title" :to="e.to">{{ e.title }}</router-link>
          <span class="row__note">{{ e.app }} | {{ dateShort(e.date) }}</span>
        </li>
      </ul>
    </section>

    <section class="block" aria-labelledby="sections">
      <h2 id="sections" class="meta-label">On this site</h2>
      <ul class="rows">
        <li v-for="a in APPS" :key="a.id" class="row">
          <router-link class="row__link item-title" :to="a.list">{{ a.name }}</router-link>
          <span class="row__note">{{ ABOUT[a.id] }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { APPS, feedItems } from '../phone/apps.js';
import { dateShort } from '../data/dates.js';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Home - Laijie Ji',
  description: "Laijie Ji's site as a normal website: book reviews, trips, notes and builds.",
  path: '/home'
});

const latest = APPS.filter((a) => ['books', 'trips', 'notes'].includes(a.id))
  .flatMap((a) => feedItems(a.id).map((e) => ({ ...e, app: a.name })))
  .sort((a, b) => b.date - a.date)
  .slice(0, 5);

const ABOUT = {
  books: "Every book I've finished, with a review of some.",
  trips: 'One frame from each trip.',
  notes: 'A few posts about things other than books.',
  builds: "Things I've built, mostly to learn something.",
  me: "Where I've lived and what I work on.",
  contact: 'How to reach me.'
};
</script>

<style scoped>
.block + .block {
  margin-top: var(--space-section);
}

.rows {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 24px;
  position: relative;
  padding: 14px 0;
  border-top: 1px solid var(--line);
}

.row__link {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: var(--line-strong);
  text-underline-offset: 0.22em;
}

/* the whole row opens it */
.row__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

@media (hover: hover) and (pointer: fine) {
  .row:hover .row__link {
    text-decoration-color: currentColor;
  }
}

.row__note {
  font: 400 14px/1.4 var(--font-sans);
  color: var(--faint);
}
</style>
