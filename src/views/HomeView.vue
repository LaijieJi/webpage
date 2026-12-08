<template>
  <!-- Not a panel: the house is the page. A small card says whose it is and
       how to get around. -->
  <section class="welcome" aria-labelledby="welcome-name">
    <h1 id="welcome-name" class="welcome__name">Laijie Ji</h1>
    <p class="welcome__line">Software developer in Valencia, working through a master's in AI at the UPV.</p>
    <router-link class="welcome__link" to="/me">who I am →</router-link>
    <p class="welcome__hint"><span>WASD or tap to walk | E to open</span> <span>I bag | M index</span></p>
  </section>
</template>

<script setup>
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';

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
  bottom: 16px;
  width: min(340px, calc(100vw - 32px));
  padding: 16px 18px 14px;
  background: var(--panel-paper);
  color: var(--panel-ink);
  border: 2px solid var(--gold);
  box-shadow: 0 0 0 4px var(--frame);
  pointer-events: auto;
}

.welcome__name {
  font: 400 28px/1.1 var(--font-serif);
}

.welcome__line {
  font: 400 15px/1.45 var(--font-serif);
  margin: 6px 0 10px;
}

.welcome__link {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  font: 400 14px/1 var(--font-mono);
  color: var(--panel-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.welcome__hint span {
  display: block;
}

.welcome__hint {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgb(42 35 48 / 0.15);
  font: 400 12px/1.4 var(--font-mono);
  color: var(--panel-faint);
}

/* on phones the bag button sits bottom-right; keep the card clear of it */
@media (max-width: 560px) {
  .welcome {
    bottom: 76px;
  }
}
</style>
