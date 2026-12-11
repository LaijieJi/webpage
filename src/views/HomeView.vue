<template>
  <!-- His phone, held over his desk: the apps are his content, every feed
       ends. Under it, the same site as a plain line, for anyone who would
       rather not scroll at all. -->
  <PhoneScene ref="scene">
    <template #screen>
      <AppFeed v-if="app && app !== 'contact'" :key="app" :app="app" :item="item" @read="read" />
      <ContactScreen v-else-if="app === 'contact'" />
      <HomeScreen v-else />
    </template>
  </PhoneScene>

  <section class="site-line" :class="{ 'site-line--app': app }" aria-labelledby="site-name">
    <h1 id="site-name" class="site-line__name">Laijie Ji</h1>
    <p class="site-line__about">Software developer in Valencia, working through a master's in AI at the UPV.</p>
    <nav class="site-line__links" aria-label="Everything, without the phone">
      <router-link to="/shelf">Books</router-link> |
      <router-link to="/photography">Trips</router-link> |
      <router-link to="/blog">Notes</router-link> |
      <router-link to="/projects">Builds</router-link> |
      <router-link to="/me">Me</router-link> |
      <router-link to="/contact">Contact</router-link>
    </nav>
  </section>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PhoneScene from '../components/phone/PhoneScene.vue';
import HomeScreen from '../components/phone/HomeScreen.vue';
import AppFeed from '../components/phone/AppFeed.vue';
import ContactScreen from '../components/phone/ContactScreen.vue';
import { APPS } from '../phone/apps.js';
import { stage, begin, end, alive, putDown, pickUp } from '../phone/timeline.js';
import { playPutDown, playPickUp } from '../phone/runner.js';
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';

const route = useRoute();
const router = useRouter();
const scene = ref(null);
// the prerendered page is the home screen; an app in the URL opens once the
// page is running, so the first render always matches it
const mounted = ref(false);

// while the phone is being picked up, it already shows where it is going
const query = computed(() => (stage.mode === 'up' && stage.target ? stage.target.query : route.query));
const app = computed(() => (mounted.value && APPS.some((a) => a.id === query.value.app) ? query.value.app : ''));
const item = computed(() => (typeof query.value.item === 'string' ? query.value.item : ''));

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => !matchMedia('(min-width: 641px)').matches;

// Opening something to read it: put the phone down on the way. The URL first
// remembers this item, so Back returns to it.
async function read(target) {
  const token = begin('down');
  if (!token) return; // one at a time
  try {
    stage.expect = '/';
    await router.replace({ query: { ...(app.value && { app: app.value }), item: target.key } });
    stage.expect = router.resolve(target.to).path;
    await playPutDown(scene.value.parts(), putDown({ repeat: stage.puts > 0, reduced: reduced() }), {
      mobile: mobile(),
      reduced: reduced(),
      alive: () => alive(token),
      navigate: async () => {
        await router.push(target.to);
        await nextTick();
        return document.querySelector('[data-reading]');
      }
    });
    if (alive(token)) stage.puts++;
  } finally {
    end(token);
  }
}

// Picked up from a page (ReadingLayout began it): play it, then go back to the phone.
onMounted(async () => {
  mounted.value = true;
  await nextTick(); // the screen shows the app before the phone comes up
  if (stage.mode !== 'up' || !stage.target) return;
  const target = stage.target, token = stage.id;
  try {
    await playPickUp(scene.value.parts(), pickUp({ reduced: reduced() }), {
      mobile: mobile(),
      alive: () => alive(token),
      page: document.querySelector('[data-reading]'),
      navigate: () => { stage.expect = '/'; return router.push(target); }
    });
  } finally {
    end(token);
  }
});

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
/* small, in a corner, always there: the site without the phone */
.site-line {
  position: fixed;
  left: 20px;
  bottom: 18px;
  z-index: 3;
  max-width: min(360px, calc(50vw - 200px));
  padding: 12px 14px;
  border-radius: 6px;
  background: rgb(241 234 216 / 0.88);
  color: var(--ink);
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
  backdrop-filter: blur(6px);
}

.site-line__name {
  margin: 0 0 4px;
  font: 650 17px/1.1 var(--font-sans);
  letter-spacing: -0.01em;
}

.site-line__about {
  margin: 0 0 8px;
  font: 400 13px/1.45 var(--font-serif);
  color: var(--muted);
}

.site-line__links {
  font: 500 12.5px/1.8 var(--font-sans);
  color: var(--faint);
}

.site-line__links a {
  color: var(--navy);
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .site-line__links a:hover {
    text-decoration-color: currentColor;
  }
}

/* on a phone, an open app has the whole screen: the line waits on the home screen */
@media (max-width: 640px) {
  .site-line--app {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

/* narrow screens: the corner is too small; the line sits under the home screen's apps */
@media (max-width: 900px) {
  .site-line {
    left: 12px;
    right: 12px;
    bottom: 12px;
    max-width: none;
  }
}
</style>
