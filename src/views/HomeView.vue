<template>
  <!-- Not a panel: the house is the page. A card says whose it is and how to
       get around, then folds into his name and the light, out of the way. -->
  <section class="welcome paper-card" :class="{ 'welcome--folded': folded, 'welcome--instant': instant }" aria-labelledby="welcome-name">
    <h1 id="welcome-name" class="welcome__name"><router-link to="/me">Laijie Ji</router-link></h1>
    <p v-if="lightLine" class="welcome__light" aria-hidden="true">{{ lightLine }}</p>
    <!-- folding: its height and its opacity go together, as one gesture -->
    <div class="welcome__more" :inert="folded || undefined">
      <div class="welcome__inner">
        <p class="welcome__line">Software developer in Valencia, working through a master's in AI at the UPV.</p>
        <router-link class="welcome__link" to="/me">who I am →</router-link>
        <p class="welcome__hint"><span>WASD or tap to walk | E to open</span> <span>I bag | M index</span></p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';
import { lightLine } from '../house/hud.js';
import { welcomed, markWelcomed } from '../house/welcome.js';

// folds on the first key or tap (the visitor has started), or after 8 s
const folded = ref(false), instant = ref(false); // instant: already welcomed this session, no fade on the way back
let timer = 0;
const fold = () => {
  folded.value = true;
  markWelcomed(sessionStorage);
  stop();
};
const stop = () => {
  clearTimeout(timer);
  window.removeEventListener('keydown', fold);
  window.removeEventListener('pointerdown', onDown);
  document.removeEventListener('visibilitychange', arm);
};
// a press on the card itself must not fold it: the link would move away before the click lands
const onDown = (e) => e.target.closest?.('.welcome') || fold();
// the 8 s only count while the tab is seen
const arm = () => { if (document.visibilityState === 'visible' && !timer) timer = setTimeout(fold, 8000); };
onMounted(() => {
  if (welcomed(sessionStorage)) { instant.value = folded.value = true; return; }
  arm();
  document.addEventListener('visibilitychange', arm);
  window.addEventListener('keydown', fold);
  window.addEventListener('pointerdown', onDown);
});
onBeforeUnmount(stop);

useSeo({
  title: 'Laijie Ji - Software Developer',
  ogTitle: 'Laijie Ji',
  description:
    "Laijie Ji - software developer in Valencia, working through a master's in AI at the UPV. Book reviews and photographs.",
  ogDescription:
    "Software developer in Valencia, working through a master's in AI at the UPV. Usually in the middle of learning something.",
  path: '/',
  ld: [
    { ...PERSON, url: pageUrl('/'), image: OG_IMAGE },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Laijie Ji', url: pageUrl('/') }
  ]
});
</script>

<style scoped>
.welcome {
  position: fixed;
  left: 16px;
  top: 16px;
  width: min(340px, calc(100vw - 150px)); /* clear of the index button */
  padding: 12px 14px;
  pointer-events: auto;
  transition: padding 0.2s var(--ease-out);
}

.welcome--folded {
  padding: 8px 12px;
}

.welcome__more {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 0.2s var(--ease-out), opacity 0.2s var(--ease-out);
}

.welcome__inner {
  min-height: 0;
  overflow: hidden;
}

.welcome--folded .welcome__more {
  grid-template-rows: 0fr;
  opacity: 0;
}

/* already welcomed this session: folded from the start, nothing to watch */
.welcome--instant,
.welcome--instant * {
  transition: none !important;
}

.welcome__name {
  font: 500 22px/1.1 var(--font-serif);
  transition: font-size 0.2s var(--ease-out);
}

.welcome--folded .welcome__name {
  font-size: 16px;
}

.welcome__name a {
  color: inherit;
  text-decoration: none;
}

@media (hover: hover) and (pointer: fine) {
  .welcome__name a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.welcome__light {
  margin-top: 4px;
  font: 400 12px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

.welcome--folded .welcome__light {
  white-space: nowrap; /* one line, so it ends above the index menu on phones */
  overflow: hidden;
  text-overflow: ellipsis;
}

/* on phones the open card waits at the bottom, clear of the index; folded, it goes up */
@media (max-width: 560px) {
  .welcome:not(.welcome--folded) {
    top: auto;
    bottom: 76px;
    width: calc(100vw - 32px);
  }
}

.welcome__line {
  font: 400 15px/1.45 var(--font-serif);
  margin: 10px 0 8px;
}

.welcome__link {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  font: 400 13px/1 var(--font-mono);
  color: var(--panel-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.welcome__hint span {
  display: block;
}

.welcome__hint {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 1px solid rgb(42 35 48 / 0.15);
  font: 400 12px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

</style>
