<template>
  <!-- Scrolling the panel is time passing: the year counts up, the line from
       Málaga to Valencia draws on, and each language lights up where I
       picked it up. Everything is in the HTML; the motion is only a reading. -->
  <section id="places" ref="el" class="life" :class="{ 'life--walking': walking }" aria-labelledby="places-title">
    <div ref="track" class="life__track">
      <div class="life__view">
        <h2 id="places-title" class="page-label life__h">Where I'm from</h2>
        <div class="life__now" aria-hidden="true">
          <p class="life__year">{{ now.year }}</p>
          <p class="life__place">{{ STOPS[now.i].place }}</p>
          <p class="life__note">{{ STOPS[now.i].note }}</p>
        </div>
        <ol class="life__stops">
          <li v-for="s in STOPS" :key="s.place"><b>{{ s.year }}</b> {{ s.place }}. {{ s.note }}</li>
        </ol>
        <div class="langs">
          <h3 class="page-label">Languages</h3>
          <ul>
            <li v-for="l in LANGUAGES" :key="l.name" :class="{ on: l.at <= now.i }">
              <span>{{ l.name }}</span><span>{{ l.from }}</span>
            </li>
          </ul>
        </div>
        <svg class="route" viewBox="0 0 1000 44" preserveAspectRatio="none" aria-hidden="true">
          <path class="route__base" :d="path" />
          <path class="route__drawn" :d="path" pathLength="1" :style="{ strokeDashoffset: 1 - now.drawn }" />
          <circle v-for="(s, k) in STOPS" :key="s.x" :cx="s.x" cy="22" r="5" :class="{ on: k <= now.i }" />
        </svg>
        <!-- labels in HTML: the stretched SVG would squash text -->
        <div class="route__labels" aria-hidden="true">
          <span v-for="s in STOPS" :key="s.x" :style="{ left: `${s.x / 10}%` }">{{ s.place.split(',')[0] }}</span>
          <span class="route__gap" style="left: 15%; top: -62px">≈ 10,000 km</span>
        </div>
      </div>
    </div>
    <p class="life__prose">
      I was born in Málaga in 2004, but I barely spent any time there. Soon after, my parents took me to
      Shangkou, in Qingtian, my grandparents' village and where my parents are from. I lived there until I
      was two or three, then came back to Spain, to Águilas, in Murcia. My cousins used to take me to the
      library there, and I'd come home with books; that reading is a big part of why Spanish always came
      easily. In 2013 we moved to Ribarroja, near Valencia. Valencian was hard the first year, and after that
      it wasn't.
    </p>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { STOPS, LANGUAGES, lifeAt } from './life.js';

const el = ref(null);
const walking = ref(false); // languages dim only once the walk runs: the prerendered page shows them all
const track = ref(null);
const now = ref(lifeAt(0));
const path = STOPS.map((s, i) => `${i ? 'L' : 'M'}${s.x} 22`).join(' ');
let box = null, raf = 0;

// progress through the tall track, measured on the panel that scrolls
function update() {
  raf = 0;
  // the stuck view's own offset in its track: 0 when it sticks, span when it lets go
  const t = track.value.getBoundingClientRect(), view = track.value.firstElementChild.getBoundingClientRect();
  const span = t.height - view.height;
  now.value = lifeAt(span > 0 ? (view.top - t.top) / span : 1);
}
const onScroll = () => { raf ||= requestAnimationFrame(update); };

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { now.value = lifeAt(1); return; }
  walking.value = true;
  box = el.value.closest('[data-panel]') || document.scrollingElement;
  box.addEventListener('scroll', onScroll, { passive: true });
  update();
});
onBeforeUnmount(() => { box?.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); });
</script>

<style scoped>
.life {
  --red: #8a3a2e;
  margin: 0 calc(-1 * clamp(20px, 5vw, 56px));
}

.life__track {
  height: 1700px; /* the scroll the route takes to walk */
}

.life__view {
  position: sticky;
  top: 0;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  grid-template-rows: auto 1fr auto;
  gap: 0 36px;
  min-height: min(460px, 80vh);
  padding: 8px clamp(20px, 5vw, 56px) 20px;
  background: var(--panel-paper);
}

.life__h {
  grid-column: 1 / -1;
  margin-bottom: 18px;
}

.life__year {
  font: 300 clamp(72px, 12vw, 124px) / 0.9 var(--font-serif);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.life__place {
  font: 500 13px/1 var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--red);
  margin: 18px 0 10px;
}

.life__note {
  font: 400 21px/1.4 var(--font-serif);
  max-width: 26ch;
  min-height: 3em;
}

.life__stops {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}


.langs ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.langs li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 9px 0;
  border-top: 1px solid rgb(42 35 48 / 0.15);
  transition: opacity 0.5s var(--ease-out), translate 0.5s var(--ease-out);
}

.life--walking .langs li:not(.on) {
  opacity: 0.3;
  translate: 8px 0;
}

.langs li span:first-child {
  font: 400 18px/1.2 var(--font-serif);
}

.langs li span:last-child {
  font: 400 12px/1.4 var(--font-mono);
  color: var(--panel-faint);
  text-align: right;
  max-width: 24ch;
}

.route {
  grid-column: 1 / -1;
  width: 100%;
  height: 44px;
  margin-top: 16px;
  overflow: visible;
}

.route__base,
.route__drawn {
  fill: none;
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}

.route__base {
  stroke: rgb(42 35 48 / 0.18);
}

.route__drawn {
  stroke: var(--panel-ink);
  stroke-dasharray: 1;
}

.route circle {
  fill: var(--panel-paper);
  stroke: var(--panel-ink);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  transition: fill 0.3s;
}

.route circle.on {
  fill: var(--panel-ink);
}

.route__labels {
  grid-column: 1 / -1;
  position: relative;
  height: 20px;
}

.route__labels span {
  position: absolute;
  top: 0;
  translate: -50% 0;
  white-space: nowrap;
  font: 400 12px/1 var(--font-mono);
  color: var(--panel-faint);
}

.route__labels .route__gap {
  font-style: italic;
  color: var(--red);
}

.life__prose {
  padding: 24px clamp(20px, 5vw, 56px) 0;
  font: 400 17px/1.65 var(--font-serif);
  max-width: calc(62ch + 2 * clamp(20px, 5vw, 56px));
}

/* without motion: no walk, just everything, in order */
@media (prefers-reduced-motion: reduce) {
  .life__track {
    height: auto;
  }

  .life__view {
    position: static;
  }

  .life__now {
    display: none;
  }

  .life__stops {
    position: static;
    width: auto;
    height: auto;
    clip-path: none;
    margin: 0;
    padding-left: 1.2em;
    font: 400 16px/1.6 var(--font-serif);
  }

  .langs li {
    opacity: 1;
    translate: none;
    transition: none;
  }

}

@media (max-width: 640px) {
  .life__view {
    grid-template-columns: 1fr;
  }

  .langs {
    margin-top: 16px;
  }

  .langs li {
    flex-direction: column;
    gap: 2px;
  }

  .langs li span:last-child {
    text-align: left;
    max-width: none;
  }

  .route__labels span:not(.route__gap):nth-child(even) {
    top: 16px;
  }

  .route {
    margin-top: 40px; /* room for the distance label above the line */
  }

  /* a phone is shorter than the whole view: the year and its line come
     first, the languages after */
  .langs {
    order: 1;
  }

  /* the last place sits at the right edge: keep its label on the page */
  .route__labels span:nth-last-child(2) {
    translate: -85% 0;
  }

  .route__labels {
    height: 34px;
  }
}
</style>
