<template>
  <!-- The places I've lived, as chapters. The line beside them draws down to
       the middle of the screen as you read; a dot fills once the line reaches
       it. Without that (prerendered, reduced motion) the line is whole. -->
  <section id="places" ref="el" class="life" :class="{ 'life--walking': walking }" aria-labelledby="places-title">
    <h2 id="places-title" class="page-label">Where I'm from</h2>
    <ol ref="list" class="chapters">
      <li
        v-for="(c, k) in CHAPTERS"
        :id="`place-${c.year}`"
        :key="c.year"
        class="chapter"
        :class="{ on: k < rail.lit }"
        :style="{ '--fill': fillOf(k) }"
      >
        <span class="chapter__dot" aria-hidden="true" />
        <p class="chapter__when"><b>{{ c.year }}</b> <span>{{ c.place }}</span></p>
        <p class="chapter__text">{{ c.text }}</p>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { CHAPTERS, railAt } from './life.js';

const el = ref(null);
const list = ref(null);
const walking = ref(false); // set on mount: the prerendered page shows the whole line
const rail = ref({ drawn: 0, lit: 0 });
const dots = ref([]);
let box = null, raf = 0;

// the part of the segment below dot k (down to dot k + 1) that is drawn, 0..1
function fillOf(k) {
  const a = dots.value[k], b = dots.value[k + 1];
  if (b === undefined) return 0;
  return Math.max(0, Math.min(1, (rail.value.drawn - a) / (b - a)));
}

// measured on every update, so a resize or rotation never leaves stale dots
function update() {
  raf = 0;
  const top = list.value.getBoundingClientRect().top;
  dots.value = [...list.value.querySelectorAll('.chapter__dot')].map((d) => {
    const r = d.getBoundingClientRect();
    return r.top + r.height / 2 - top;
  });
  const page = box === document.scrollingElement;
  const boxTop = page ? 0 : box.getBoundingClientRect().top;
  const height = page ? window.innerHeight : box.clientHeight;
  // at the end of the page the last dot may never reach the middle: draw it all
  const atEnd = box.scrollTop + height >= box.scrollHeight - 1;
  rail.value = railAt(atEnd ? Infinity : boxTop + height / 2 - top, dots.value);
}
const onScroll = () => { raf ||= requestAnimationFrame(update); };

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  walking.value = true;
  box = document.scrollingElement; // the page itself scrolls; its scroll events reach the window
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  cancelAnimationFrame(raf);
});
</script>

<style scoped>
.life {
  --mark: var(--accent);
  --dot: 11px;
  --dot-y: 14px; /* the dot's centre, level with the year */
}

.chapters {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
}

.chapter {
  position: relative;
  padding: 0 0 36px 36px;
}

.chapter:last-child {
  padding-bottom: 0;
}

/* the line down to the next chapter's dot: faint underneath, ink on top */
.chapter:not(:last-child)::before,
.chapter:not(:last-child)::after {
  content: '';
  position: absolute;
  left: calc(var(--dot) / 2 - 1px);
  top: var(--dot-y);
  width: 2px;
  height: 100%;
}

.chapter::before {
  background: var(--line-strong);
}

.chapter::after {
  background: var(--ink);
  transform-origin: top;
}

.life--walking .chapter::after {
  transform: scaleY(var(--fill));
}

.chapter__dot {
  position: absolute;
  left: 0;
  top: calc(var(--dot-y) - var(--dot) / 2);
  width: var(--dot);
  height: var(--dot);
  border: 2px solid var(--ink);
  border-radius: 50%;
  background: var(--ink);
  z-index: 1;
  transition: background-color 0.3s var(--ease-out);
}

.life--walking .chapter:not(.on) .chapter__dot {
  background: var(--foam);
}

.chapter__when {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 0 0 8px;
}

.chapter__when b {
  font: 500 26px/1.1 var(--font-serif);
  font-variant-numeric: tabular-nums;
}

.chapter__when span {
  font: 600 11.5px/1 var(--font-sans);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--mark);
}

.chapter__text {
  font: 400 18.5px/1.7 var(--font-serif); /* the prose size (main.css) */
  max-width: 58ch;
  margin: 0;
}

@media (max-width: 640px) {
  .chapter {
    padding-left: 28px;
  }
}
</style>
