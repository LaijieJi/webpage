<template>
  <!-- The books stand on the shelf, oldest year on the left. The better I
       rated one, the taller it stands; the ones I reviewed open the review. -->
  <div class="spines">
    <p class="spines__readout" aria-hidden="true">
      <template v-if="current">
        <b>{{ current.title }}</b> | {{ current.author }} | {{ current.year }}<template v-if="current.rating"> | {{ current.rating }}/5</template>
      </template>
      <template v-else>Point at a book, or tab through them.</template>
    </p>
    <div ref="row" class="spines__row" @pointermove="onMove" @pointerleave="lift = null">
      <section v-for="y in years" :key="y.year" class="spines__year" :class="{ 'spines__year--empty': !y.books.length }">
        <div class="spines__books">
          <component
            :is="book.slug ? RouterLink : 'button'"
            v-for="book in y.books"
            :key="book.title"
            :ref="(c) => c && (els[book.title] = c.$el || c)"
            :to="book.slug ? `/blog/${book.slug}` : undefined"
            :type="book.slug ? undefined : 'button'"
            class="spine"
            :class="{ 'spine--review': book.slug }"
            :style="spineStyle(book)"
            :aria-label="labelOf(book)"
            @focus="current = book"
            @pointerenter="current = book"
          />
          <span v-if="!y.books.length" class="spines__none">nothing finished</span>
        </div>
        <h3 class="spines__label">{{ y.year }}</h3>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { shelf } from '../../data/shelf.js';
import { coverFor } from '../../data/covers.js';
import { spineHeight } from '../../data/spine.js';

const row = ref(null);
const current = ref(null);
const lift = ref(null); // pointer x over the row, or null
const els = {};

// every year from the first book to now, oldest first, empty years included
const years = computed(() => {
  const by = new Map(shelf.map((y) => [y.year, [...y.books].reverse()]));
  const first = Math.min(...by.keys()), last = Math.max(...by.keys());
  return Array.from({ length: last - first + 1 }, (_, i) => ({ year: first + i, books: by.get(first + i) || [] }));
});

const labelOf = (b) => [b.title, b.author, `read ${b.year}`, b.rating ? `rated ${b.rating} out of 5` : '', b.slug ? 'review' : ''].filter(Boolean).join(', ');

function liftFor(book) {
  const el = els[book.title];
  if (lift.value === null || !el) return 0;
  const r = el.getBoundingClientRect();
  return Math.max(0, 1 - Math.abs(lift.value - (r.left + r.width / 2)) / 90);
}

function spineStyle(book) {
  const cover = coverFor(book.cover || book.slug);
  return {
    height: `${spineHeight(book.rating)}px`,
    backgroundImage: cover ? `url(${cover})` : undefined,
    '--lift': liftFor(book)
  };
}

let raf = 0;
function onMove(e) {
  if (e.pointerType === 'touch' && e.buttons === 0) return;
  const x = e.clientX;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => { lift.value = x; });
}

// newest books are on the right: start there
onMounted(() => { row.value.scrollLeft = row.value.scrollWidth; });
</script>

<style scoped>
.spines__readout {
  min-height: 3em;
  font: 400 14px/1.5 var(--font-mono);
  color: var(--panel-faint);
  margin-bottom: 8px;
}

.spines__readout b {
  font: 500 17px/1.3 var(--font-serif);
  color: var(--panel-ink);
}

.spines__row {
  display: flex;
  align-items: flex-end;
  gap: 0;
  overflow-x: auto;
  padding: 24px 4px 0;
  scrollbar-width: thin;
}

.spines__year {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0 10px;
  border-right: 1px dashed rgb(42 35 48 / 0.18);
}

.spines__books {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  min-height: 200px;
  padding-bottom: 6px;
  /* the plank */
  border-bottom: 8px solid #7a5234;
  box-shadow: 0 2px 0 #4a301e;
}

.spines__year:last-child {
  border-right: 0;
}

.spine {
  flex: none;
  width: 26px;
  padding: 0;
  border: 0;
  border-radius: 2px 2px 0 0;
  background: #5b4a6a center / auto 100% no-repeat;
  box-shadow: inset -3px 0 0 rgb(0 0 0 / 0.25), inset 2px 0 0 rgb(255 255 255 / 0.15);
  translate: 0 calc(var(--lift, 0) * -14px);
  transition: translate 0.18s var(--ease-out);
  cursor: default;
}

.spine--review {
  cursor: pointer;
}

/* reviewed books carry a gold band, like a library label */
.spine--review::after {
  content: '';
  display: block;
  height: 5px;
  margin-top: 10px;
  background: #c9a85a; /* the gold band the shelf's line talks about */
}

.spine:focus-visible {
  outline: 2px solid var(--panel-ink);
  outline-offset: 2px;
  translate: 0 -14px;
}

.spines__none {
  align-self: center;
  writing-mode: vertical-rl;
  rotate: 180deg;
  font: 400 12px/1 var(--font-mono);
  color: var(--panel-faint);
  padding: 8px 0;
}

.spines__label {
  font: 400 12px/1 var(--font-mono);
  color: var(--panel-faint);
  text-align: center;
  margin-top: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .spine {
    translate: none;
    transition: none;
  }
}
</style>
