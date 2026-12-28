<template>
  <!-- The phone's home screen, as an iPhone lays it out, over a photo of his:
       a widget with what he is reading now, the apps in a grid of four, and
       the dock. -->
  <div class="home-screen">
    <picture class="home-screen__wall" aria-hidden="true">
      <source type="image/webp" :srcset="wallpaperImg.webp" sizes="360px" />
      <img :src="wallpaperImg.src" :style="{ background: `url(${wallpaperImg.blur}) center / cover` }" alt="" fetchpriority="high" decoding="async" />
    </picture>
    <section class="widget" aria-labelledby="reading-next">
      <h2 id="reading-next" class="widget__label">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" /></svg>
        <!-- a widget opens its app: the whole card is this link -->
        <router-link v-slot="{ href, navigate }" :to="{ path: '/', query: { app: 'books' } }" custom>
          <a class="widget__link" :href="href" @click="navigate">Reading next</a>
        </router-link>
      </h2>
      <ul class="widget__list">
        <li v-for="b in readingList" :key="b.title"><b>{{ b.title }}</b> {{ b.author }}</li>
      </ul>
    </section>
    <div class="widgets">
      <WeatherWidget />
      <TripWidget />
    </div>
    <nav class="tray" aria-label="Apps">
      <ul v-for="(row, r) in [GRID, DOCK]" :key="r" :class="r ? 'dock' : 'home-screen__apps'">
        <li v-for="(app, i) in row" :key="app.id">
          <!-- custom: router-link ignores the query and would mark every app as the current page -->
          <router-link v-slot="{ href, navigate }" :to="{ path: '/', query: { app: app.id } }" custom>
            <a
              class="app-icon" :data-app="app.id" :href="href" draggable="false" aria-haspopup="menu" :style="{ '--i': r * 4 + i }"
              @click="menu ? $event.preventDefault() : navigate($event)"
              @pointerdown="press($event, app)" @pointermove="drift" @pointerup="release" @pointercancel="release" @pointerleave="release"
              @contextmenu.prevent="hold($event.currentTarget, app)"
            >
              <span class="app-icon__tile" :class="`app-icon__tile--${app.id}`" aria-hidden="true">
                <!-- Me is his own face; the others are Lucide icons (lucide-static 1.90.0, ISC licence, (c) Lucide Icons and Contributors) -->
                <img v-if="app.id === 'me'" class="app-icon__face" :src="face" alt="" />
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <g v-if="app.id === 'books'"><rect width="8" height="18" x="3" y="3" rx="1" /><path d="M7 3v18" /><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z" /></g>
                  <g v-else-if="app.id === 'trips'"><path d="m4.557 12.585 3.161 3.1a1 1 0 0 0 1.475-.082l1.835-2.248a1 1 0 0 1 1.49-.068l1.407 1.438a1 1 0 0 0 1.347.076l3.821-3.114" /><path d="M9.895 2.553a1 1 0 0 0-1.777-.021l-.06.135-6 17A1 1 0 0 0 3.001 21h18a1 1 0 0 0 .941-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z" /></g>
                  <g v-else-if="app.id === 'notes'"><path d="M2 6h4M2 10h4M2 14h4M2 18h4" /><rect width="16" height="20" x="4" y="2" rx="2" /><path d="M9.5 8h5M9.5 12H16M9.5 16H14" /></g>
                  <g v-else-if="app.id === 'builds'"><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></g>
                  <g v-else><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></g>
                </svg>
              </span>
              <!-- in the dock, as on an iPhone, the name is not shown, only read out -->
              <span class="app-icon__name" :class="{ 'app-icon__name--dock': r }">{{ app.name }}</span>
            </a>
          </router-link>
        </li>
      </ul>
    </nav>
    <Transition name="menu">
      <AppMenu v-if="menu" :key="menu.app.id" v-bind="menu" @close="closeMenu" />
    </Transition>
    <!-- the first time in a visit, the phone wakes up: its lock screen for a
         moment, then the apps land (index.html starts it, before anything is painted) -->
    <div class="lock" aria-hidden="true" @click="wakeUp">
      <p class="lock__date">{{ lock.date }}</p>
      <p class="lock__time">{{ lock.time }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { APPS } from '../../phone/apps.js';
import { wallpaperImg } from '../../data/media.js';
import { readingList } from '../../data/books.js';
import { hasActed } from '../../phone/modality.js';
import { wakeUp } from '../../phone/wake.js';
import { phoneTime } from '../../data/phone.js';
import AppMenu from './AppMenu.vue';
import WeatherWidget from './WeatherWidget.vue';
import face from '../../assets/media/avatar-small.webp';
import TripWidget from './TripWidget.vue';

const router = useRouter();
// the apps in the grid; the two that reach him, in the dock
const DOCK = APPS.filter((a) => a.id === 'me' || a.id === 'contact');
const GRID = APPS.filter((a) => !DOCK.includes(a));

// an icon held for a moment opens its menu, and is not a tap any more
const menu = ref(null); // { app, tile }
let timer = 0, from = null;
function hold(icon, app) {
  release();
  menu.value ||= { app, tile: icon.querySelector('.app-icon__tile') };
}
function press(e, app) {
  if (e.button) return;
  const icon = e.currentTarget;
  from = { x: e.clientX, y: e.clientY };
  timer = setTimeout(() => hold(icon, app), 450);
}
const drift = (e) => { if (timer && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) release(); };
const release = () => { clearTimeout(timer); timer = 0; };
onBeforeUnmount(release);
function closeMenu(back = true) {
  if (back) menu.value?.tile.closest('a').focus({ preventScroll: true });
  menu.value = null;
}

const lock = ref({ date: '', time: '' });
onMounted(() => {
  const now = new Date();
  lock.value = { date: now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }), time: phoneTime(now) };
  // back from an app: focus stays where you were, on that app's icon (the
  // browser's Back leaves the app ahead in the history, the Home link behind)
  const { back, forward } = router.options.history.state || {};
  const app = [forward, back].map((from) => typeof from === 'string' && new URLSearchParams(from.split('?')[1] || '').get('app')).find(Boolean);
  if (app && hasActed()) document.querySelector(`.app-icon[data-app="${app}"]`)?.focus({ preventScroll: true });
});
</script>

<style scoped>
.home-screen {
  isolation: isolate;
  height: 100%;
  padding: calc(var(--top) + 3cqw) 6.5cqw 0;
  background: var(--navy);
  color: #fff;
  font-family: var(--ios);
  --focus: #fff;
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

/* the photo stays, the white over it stays legible */
.home-screen__wall::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(rgb(14 22 40 / 0.35), rgb(14 22 40 / 0.18) 40%, rgb(14 22 40 / 0.3));
}

/* a medium widget: frosted glass over the wallpaper */
.widget {
  margin: 0 0 4.6cqw;
  padding: 4.2cqw 4.6cqw;
  border-radius: 5.6cqw;
  background: rgb(16 26 46 / 0.4); /* dark glass: the sky behind it is pale */
  backdrop-filter: blur(24px) saturate(1.6);
  -webkit-backdrop-filter: blur(24px) saturate(1.6);
  box-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.45), 0 4px 18px rgb(0 0 0 / 0.12);
}

.widget__label {
  display: flex;
  align-items: center;
  gap: 1.4cqw;
  margin: 0 0 3cqw;
  font: 600 3.4cqw/1 var(--ios);
  color: var(--sky);
}

.widget {
  position: relative;
  transition: filter 0.25s;
}

.widget__link {
  color: inherit;
  -webkit-tap-highlight-color: transparent;
}

.widget__link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}

.widget__link:focus-visible {
  outline: none;
}

.widget:has(.widget__link:focus-visible) {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .widget:hover {
    filter: brightness(1.12);
  }
}

.widget:has(.widget__link:active) {
  filter: brightness(0.8);
  transition: none;
}

.widget__label svg {
  width: 3.8cqw;
  height: 3.8cqw;
  fill: currentColor;
}

.widget__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2.6cqw;
  font: 400 3.4cqw/1.25 var(--ios);
  color: rgb(255 255 255 / 0.88);
}

.widget__list b {
  display: block;
  font: 600 4cqw/1.2 var(--ios);
  color: #fff;
}

/* two small widgets under the medium one, as an iPhone stacks them */
.widgets {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4.6cqw;
  margin: 0 0 6cqw;
}

/* the grid: four across, as on an iPhone; on the widgets' dark glass, so the
   names read over the pale sky */
.home-screen__apps {
  list-style: none;
  margin: 0;
  padding: 3.4cqw 0;
  border-radius: 5.6cqw;
  background: rgb(16 26 46 / 0.5);
  backdrop-filter: blur(24px) saturate(1.6);
  -webkit-backdrop-filter: blur(24px) saturate(1.6);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6cqw 0;
}

.app-icon {
  -webkit-touch-callout: none; /* held, it opens our menu, not the browser's */
  -webkit-user-select: none;
  user-select: none;
  display: grid;
  justify-items: center;
  gap: 1.6cqw;
  color: #fff;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.app-icon__tile {
  display: grid;
  place-items: center;
  width: 16cqw;
  aspect-ratio: 1;
  border-radius: 22.5%;
  color: var(--foam);
  box-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.3), 0 1px 4px rgb(0 0 0 / 0.18);
}

/* pressed: the icon darkens at once, as on an iPhone, and lets go gently */
.app-icon__tile {
  transition: filter 0.25s;
}

@media (hover: hover) and (pointer: fine) {
  .app-icon:hover .app-icon__tile {
    filter: brightness(1.08);
  }
}

.app-icon:active .app-icon__tile {
  filter: brightness(0.7);
  transition: none;
}

.app-icon__tile svg {
  width: 52%;
  height: 52%;
}

/* the icons in the site's colours: gold for books, sky to navy, paper, night */
.app-icon__tile--books { background: linear-gradient(160deg, #dcc07a, var(--gold)); color: var(--night); }
.app-icon__tile--trips { background: linear-gradient(180deg, var(--haze), var(--navy)); }
.app-icon__tile--notes { background: var(--foam); color: var(--navy); }
.app-icon__tile--builds { background: var(--night); color: var(--sky); }
.app-icon__tile--me { background: var(--foam); overflow: hidden; }

.app-icon__face {
  width: 100%;
  height: 100%;
}
.app-icon__tile--contact { background: var(--surface); color: var(--navy); }

.app-icon__name {
  font: 400 max(11px, 2.9cqw)/1 var(--ios);
  letter-spacing: 0.01em;
  text-shadow: 0 1px 2px rgb(0 0 0 / 0.6), 0 0 8px rgb(0 0 0 / 0.35);
}

/* in the dock the name is only read out */
.app-icon__name--dock {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* the dock: a slab of glass at the foot, its icons without names */
.dock {
  position: absolute;
  left: 3.2cqw;
  right: 3.2cqw;
  bottom: calc(var(--bottom) - 3cqw);
  list-style: none;
  margin: 0;
  padding: 4cqw 0;
  display: flex;
  justify-content: center;
  gap: 8cqw;
  border-radius: 8.5cqw;
  background: rgb(255 255 255 / 0.22);
  backdrop-filter: blur(28px) saturate(1.6);
  -webkit-backdrop-filter: blur(28px) saturate(1.6);
  box-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.4);
}

/* a short screen: the home screen grows and scrolls instead of clipping its apps */
@media (max-height: 560px) {
  .home-screen {
    height: auto;
    min-height: 100%;
    padding-bottom: 28px;
  }

  .dock {
    position: static;
    margin-top: 6cqw;
  }
}

/* a phone: its own status bar and home indicator, their own spaces */
@media (max-width: 640px) {
  .home-screen {
    padding-top: calc(var(--top) + 6cqw);
  }

  /* the line with his name sits at the foot here: no dock, its two apps are one more row of
     the same tray. One glass for both rows: two would each blur their own edge, and show a seam */
  .tray {
    border-radius: 5.6cqw;
    background: rgb(16 26 46 / 0.5);
    backdrop-filter: blur(24px) saturate(1.6);
    -webkit-backdrop-filter: blur(24px) saturate(1.6);
  }

  .home-screen__apps,
  .dock {
    border-radius: 0;
    background: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .home-screen__apps {
    padding-bottom: 2.6cqw;
  }

  .dock {
    position: static;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    margin-top: 0;
    padding: 2.6cqw 0 3.4cqw;
    gap: 0;
    box-shadow: none;
  }

  .app-icon__name--dock {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
  }
}

/* a short phone: the apps before the reading widget, or the line below covers them */
@media (max-width: 640px) and (min-height: 561px) and (max-height: 840px), (min-width: 481px) and (max-width: 640px) and (min-height: 561px) {
  .widget {
    display: none;
  }
}

/* shorter still for its width, everything on it being as wide as it is: the apps alone */
@media (max-width: 640px) and (min-height: 561px) and (max-height: 630px),
  (min-width: 481px) and (max-width: 640px) and (min-height: 561px) and (max-height: 900px) {
  .widgets {
    display: none;
  }
}
</style>

<style>
/* Waking up, once a visit: plain CSS from the first paint, over in 1.2 s with or
   without the script. Unscoped: it is the whole phone that wakes. */
.lock {
  display: none;
}

.waking .lock {
  display: block;
  position: absolute;
  inset: 0;
  z-index: 9;
  padding-top: calc(var(--top) + 12cqw);
  text-align: center;
  color: #fff;
  font-family: var(--ios);
  text-shadow: 0 1px 12px rgb(0 0 0 / 0.25);
  animation: unlock 950ms cubic-bezier(0.32, 0.72, 0, 1) both;
}

.lock p {
  margin: 0;
}

.lock__date {
  min-height: 1.3em;
  font: 600 5cqw/1.3 var(--ios);
}

.lock__time {
  font: 600 24cqw/1 var(--ios);
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.waking .status__time {
  animation: land-glass 300ms 800ms both;
}

.waking :is(.home-screen .widget, .widgets > *, .tray, .home-screen__apps, .dock) {
  animation: land-glass 350ms 680ms both;
}

.waking .app-icon {
  animation: land-icon 480ms cubic-bezier(0.23, 1, 0.32, 1) calc(680ms + var(--i) * 28ms) both;
}

@keyframes unlock {
  0%, 56% { opacity: 1; transform: none; visibility: visible; animation-timing-function: cubic-bezier(0.4, 0, 1, 1); }
  80%, 100% { opacity: 0; transform: translateY(-14%); visibility: hidden; }
}

@keyframes land-glass {
  from { opacity: 0; }
}

@keyframes land-icon {
  from { opacity: 0; transform: scale(1.4); }
}

@keyframes screen-on {
  from { filter: brightness(0); }
}

@media (min-width: 641px) and (min-height: 561px) {
  .waking .phone__screen {
    animation: screen-on 320ms ease-out both;
  }

  /* each glass fades by itself here: under a faded tray they would have nothing to blur */
  .waking .tray {
    animation: none;
  }
}

@media (max-width: 640px), (max-height: 560px) {
  .waking .site-line {
    animation: land-glass 350ms 800ms both;
  }
}
</style>
