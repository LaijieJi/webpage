<template>
  <!-- The phone's home screen, over a photo of his: what he is reading now, and his apps. -->
  <div class="home-screen">
    <picture class="home-screen__wall" aria-hidden="true">
      <source type="image/webp" :srcset="wallpaperImg.webp" sizes="360px" />
      <img :src="wallpaperImg.src" alt="" decoding="async" />
    </picture>
    <p class="home-screen__clock" aria-hidden="true">{{ clock }}</p>
    <section class="reading-now" aria-labelledby="reading-now">
      <h2 id="reading-now" class="reading-now__label">Reading now</h2>
      <ul class="reading-now__list">
        <li v-for="b in readingList" :key="b.title"><b>{{ b.title }}</b> {{ b.author }}</li>
      </ul>
    </section>
    <nav aria-label="Apps">
      <ul class="home-screen__apps">
        <li v-for="app in APPS" :key="app.id">
          <!-- custom: router-link ignores the query and would mark every app as the current page -->
          <router-link v-slot="{ href, navigate }" :to="{ path: '/', query: { app: app.id } }" custom>
            <a class="app-icon" :data-app="app.id" :href="href" @click="navigate">
              <span class="app-icon__tile" :class="`app-icon__tile--${app.id}`" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <g v-if="app.id === 'books'"><path d="M5 4h3v16H5zM10 4h3v16h-3z" /><path d="M15.5 5.2l2.9-.8 3.6 15-2.9.8z" /></g>
                  <g v-else-if="app.id === 'trips'"><path d="M2 19l6.5-10 4 6 2.5-3.5L22 19z" /><circle cx="17" cy="6" r="2" /></g>
                  <g v-else-if="app.id === 'notes'"><path d="M6 3h9l4 4v14H6z" /><path d="M9 11h7M9 14.5h7M9 18h4" /></g>
                  <g v-else-if="app.id === 'builds'"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" /></g>
                  <g v-else-if="app.id === 'me'"><circle cx="6" cy="5" r="2" /><circle cx="18" cy="12" r="2" /><circle cx="7" cy="19" r="2" /><path d="M7.7 6.1l8.6 4.8M16.3 13.1l-7.6 4.8" /></g>
                  <g v-else><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3.5 7l8.5 6.5L20.5 7" /></g>
                </svg>
              </span>
              <span class="app-icon__name">{{ app.name }}</span>
            </a>
          </router-link>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { APPS } from '../../phone/apps.js';
import { wallpaperImg } from '../../data/media.js';
import { readingList } from '../../data/books.js';
import { usingKeyboard } from '../../phone/modality.js';

const clock = ref('');
const router = useRouter();
onMounted(() => {
  clock.value = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  // back from an app: focus stays where you were, on that app's icon
  const from = router.options.history.state?.back;
  const app = typeof from === 'string' && new URLSearchParams(from.split('?')[1] || '').get('app');
  if (app && usingKeyboard()) document.querySelector(`.app-icon[data-app="${app}"]`)?.focus({ preventScroll: true });
});
</script>

<style scoped>
.home-screen {
  position: relative;
  isolation: isolate;
  height: 100%;
  padding: 14% 8% 0;
  background: var(--navy);
  color: var(--foam);
}

.home-screen__wall,
.home-screen__wall img {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 40%;
}

/* the photo stays, the text stays legible over it */
.home-screen__wall::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(rgb(14 22 40 / 0.45), rgb(14 22 40 / 0.15) 35%, rgb(14 22 40 / 0.55));
}

.home-screen__clock {
  min-height: 1em;
  margin: 0 0 12%;
  font: 600 clamp(40px, 9vh, 64px)/1 var(--font-sans);
  letter-spacing: -0.03em;
  text-align: center;
  text-shadow: 0 2px 12px rgb(0 0 0 / 0.25);
}

.reading-now {
  margin: 0 0 12%;
  padding: 12px 14px;
  border-radius: 18px;
  background: rgb(241 234 216 / 0.16);
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.18);
}

.reading-now__label {
  margin: 0 0 8px;
  font: 600 10.5px/1 var(--font-sans);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.85;
}

.reading-now__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
  font: 400 12px/1.3 var(--font-sans);
}

.reading-now__list b {
  display: block;
  font: 500 14px/1.25 var(--font-serif);
}

.home-screen__apps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px 12px;
}

.app-icon {
  display: grid;
  justify-items: center;
  gap: 6px;
  color: var(--foam);
  text-decoration: none;
  transition: transform 160ms var(--ease-out);
}

.app-icon:active {
  transform: scale(0.95);
}

.app-icon__tile {
  display: grid;
  place-items: center;
  width: min(60px, 17vw);
  aspect-ratio: 1;
  border-radius: 24%;
  color: var(--foam);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25), 0 6px 14px rgb(0 0 0 / 0.25);
}

.app-icon__tile svg {
  width: 52%;
  height: 52%;
}

.app-icon__tile--books { background: linear-gradient(160deg, #8d4632, #6a2f20); }
.app-icon__tile--trips { background: linear-gradient(180deg, #8fa9c9, #3d5f8f); }
.app-icon__tile--notes { background: var(--foam); color: var(--ink); }
.app-icon__tile--builds { background: #1d2333; color: var(--teal); }
.app-icon__tile--me { background: var(--teal); color: var(--ink); }
.app-icon__tile--contact { background: #e9e2cf; color: var(--navy); }

.app-icon__name {
  font: 500 12px/1 var(--font-sans);
  text-shadow: 0 1px 6px rgb(0 0 0 / 0.4);
}
</style>
