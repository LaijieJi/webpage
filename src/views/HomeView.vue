<template>
  <!-- His phone, held over his desk: the apps are his content, every feed
       ends. Under it, the same site as a plain line, for anyone who would
       rather not scroll at all. -->
  <PhoneScene ref="scene" :tone="tone" :open="Boolean(app)" @grab="grab" @nudge="feed?.nudge($event)">
    <template #screen>
      <!-- what is behind an app while it is being swiped away -->
      <HomeScreen v-if="lifted && app" inert />
      <!-- an app grows out of its icon and goes back into it, as on an iPhone -->
      <Transition :css="false" @leave="onLeave" @enter="onEnter">
        <AppFeed v-if="app && app !== 'contact'" ref="feed" :key="app" :app="app" :item="item" @read="read" />
        <ContactScreen v-else-if="app === 'contact'" />
        <HomeScreen v-else />
      </Transition>
    </template>
  </PhoneScene>

  <section class="site-line" :class="{ 'site-line--app': app, 'site-line--away': stage.mode !== 'idle' }" aria-labelledby="site-name">
    <h1 id="site-name" class="site-line__name">Laijie Ji</h1>
    <p class="site-line__about">Software developer in Valencia, working through a master's in AI at the UPV.</p>
    <p class="site-line__invite"><b>Pick an app and doomscroll me.</b> <span>It does end, I promise.</span></p>
    <!-- the same places as the apps, for anyone who would rather not use the phone -->
    <p class="site-line__lead"><router-link to="/home">Or read it as a normal website</router-link></p>
    <nav class="site-line__links" aria-label="The normal website" @click="stage.plain = true">
      <template v-for="(a, i) in APPS" :key="a.id"><router-link :to="a.list">{{ a.name }}</router-link><template v-if="i < APPS.length - 1"> | </template></template>
    </nav>
    <!-- the newest thing on the site, whichever app it is in -->
    <p class="site-line__latest">
      <span class="meta-label">Latest</span>
      <router-link :to="latest.to">{{ latest.title }}</router-link> | {{ latest.date }}
    </p>
  </section>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter, loadRouteLocation } from 'vue-router';
import { useHead } from '@unhead/vue';
import { loadEntry } from '../router.js';
import PhoneScene from '../components/phone/PhoneScene.vue';
import HomeScreen from '../components/phone/HomeScreen.vue';
import AppFeed from '../components/phone/AppFeed.vue';
import ContactScreen from '../components/phone/ContactScreen.vue';
import { APPS } from '../phone/apps.js';
import posts, { cardTitle } from '../data/posts.js';
import trips from '../data/photography.js';
import { postPath, tripPath } from '../data/paths.js';
import { dateShort } from '../data/dates.js';
import { stage, begin, end, alive, putDown, pickUp } from '../phone/timeline.js';
import { playPutDown, playPickUp } from '../phone/runner.js';
import { follow, fingerAt, goesHome, speed, spring } from '../phone/swipe.js';
import { takeOff } from '../phone/flight.js';
import { wakeUp } from '../phone/wake.js';
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';

const route = useRoute();
const router = useRouter();
const scene = ref(null), feed = ref(null);
// the prerendered page is the home screen; an app in the URL opens once the
// page is running, so the first render always matches it
const mounted = ref(false);

// while the phone is being picked up, it already shows where it is going
const query = computed(() => (stage.mode === 'up' && stage.target ? stage.target.query : route.query));
const app = computed(() => (mounted.value && APPS.some((a) => a.id === query.value.app) ? query.value.app : ''));
const item = computed(() => (typeof query.value.item === 'string' ? query.value.item : ''));

// the newest entry or trip (both lists are newest first)
const latest = [
  posts[0] && { to: postPath(posts[0]), title: cardTitle(posts[0]), at: posts[0].frontmatter.date },
  trips[0] && { to: tripPath(trips[0].slug), title: trips[0].frontmatter.title, at: trips[0].frontmatter.date }
].filter(Boolean).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((e) => ({ ...e, date: dateShort(e.at) }))[0];

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// the status bar: black over a light screen, white over the rest
const tone = computed(() => (app.value === 'notes' || app.value === 'contact' ? 'dark' : 'light'));

// Opening and closing an app, from and back into its icon. Only for a change the
// visitor makes: not for the app the page opens with, nor one the phone comes back to.
const animating = ref(false);
let leaving = null;
let opening = null; // the app growing right now: Home before it lands sends it back from where it is
const appOf = (el) => (el.classList.contains('contact-screen') ? 'contact' : [...el.classList].find((c) => c.startsWith('feed--'))?.slice(6));
function onLeave(el, done) {
  leaving = { el, done };
  requestAnimationFrame(() => { if (leaving?.el === el) { leaving = null; done(); } }); // nothing came in
}
function onEnter(el, done) {
  const out = leaving; leaving = null;
  const finish = () => { out?.done(); done(); };
  if (!out || !animating.value || stage.mode !== 'idle') return finish();
  if (opening?.win === out.el) {
    // the home still on screen is the one it left; this new copy waits unseen
    const o = opening; opening = null;
    el.style.opacity = '0';
    o.anims.forEach((a) => a.reverse());
    return o.anims[0].finished.then(() => { el.style.opacity = ''; finish(); }, finish);
  }
  const IOS = 'cubic-bezier(0.32, 0.72, 0, 1)';
  if (reduced()) {
    out.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }).finished.then(finish, finish);
  }
  const grows = out.el.classList.contains('home-screen');
  const home = grows ? out.el : el, win = grows ? el : out.el;
  const tile = home.querySelector(`.app-icon[data-app="${appOf(win)}"] .app-icon__tile`);
  if (!tile) return finish();
  win.style.transform = ''; // measured where it belongs, not where a swipe has it
  const box = win.getBoundingClientRect(), r = tile.getBoundingClientRect();
  const s = r.width / box.width, W = box.width, H = box.height;
  const at = `translate(${r.left + r.width / 2 - (box.left + W / 2)}px, ${r.top + r.height / 2 - (box.top + H / 2)}px) scale(${s})`;
  const icon = `inset(${(H - W) / 2}px 0 round ${W * 0.24}px)`, full = 'inset(0px 0px round 0px)';
  const origin = `${r.left + r.width / 2 - box.left}px ${r.top + r.height / 2 - box.top}px`;
  if (!grows && swiped) {
    const { at, v } = swiped; letGo();
    const to = { x: r.left + r.width / 2 - (box.left + W / 2), y: r.top + r.height / 2 - (box.top + H / 2), s };
    home.style.transformOrigin = origin;
    const land = win.animate(spring(at, to, v, 460).map((f) => {
      const k = Math.min(1, Math.max(0, (at.s - f.s) / (at.s - to.s)));
      return { ...drawn(f, H, W, k), opacity: k < 0.85 ? 1 : (1 - k) / 0.15 };
    }), { duration: 460, fill: 'forwards' });
    home.animate([behindAt(at.p), behindAt(1)], { duration: 460, easing: IOS });
    return land.finished.then(finish, finish).then(() => { home.style.transformOrigin = ''; });
  }
  // from wherever the home screen is now: it may still be settling from the last app
  const { transform, filter } = getComputedStyle(home);
  const now = { transform, filter: filter === 'none' ? 'brightness(1)' : filter };
  home.style.transformOrigin = origin;
  const ms = grows ? 460 : 400;
  const frames = grows
    ? [{ transform: at, clipPath: icon, opacity: 0 }, { opacity: 1, offset: 0.06 }, { transform: 'none', clipPath: full, opacity: 1 }]
    : [{ transform: 'none', clipPath: full, opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: at, clipPath: icon, opacity: 0 }];
  // the home screen stays behind, pushed back and darkened, never faded to nothing
  const near = { transform: 'scale(1)', filter: 'brightness(1)' }, back = { transform: 'scale(1.1)', filter: 'brightness(0.6)' };
  const behind = grows ? [now, back] : [back, near];
  win.style.zIndex = '1'; // over the dock, both ways
  const a = win.animate(frames, { duration: ms, easing: IOS, fill: 'forwards' });
  const b = home.animate(behind, { duration: ms, easing: IOS });
  if (grows) opening = { win, anims: [a, b] };
  a.finished.then(finish, finish).then(() => {
    home.style.transformOrigin = '';
    if (opening?.win === win) opening = null;
    if (grows) { a.cancel(); win.style.zIndex = ''; }
  });
}

// Swiping an app away by the bar at its foot. While the finger is down the app is
// the finger's; let go, it flies into its icon (onEnter above) or springs open again.
const lifted = ref(false);
let swiped = null; // { at, v }: where the finger has it, and its speed
let drag = null, back = null;
const behindAt = (p) => ({ transform: `scale(${1.1 - 0.1 * p})`, filter: `brightness(${0.6 + 0.4 * p})` });
// k: from the screen's shape (0) to its icon's (1)
const drawn = ({ x, y, s }, H, W, k = 0) => ({
  transform: `translate(${x}px, ${y}px) scale(${s})`,
  clipPath: `inset(${((H - W) / 2) * k}px 0px round ${W * (0.106 * Math.min(1, (1 - s) * 20) * (1 - k) + 0.24 * k)}px)`
});
function letGo() {
  drag?.abort(); drag = null;
  back?.forEach((a) => a.cancel()); back = null;
  swiped = null;
  lifted.value = false;
}
onBeforeUnmount(letGo);

function grab(e) {
  const win = scene.value.parts().screen.querySelector('.feed, .contact-screen');
  if (e.button || drag || opening || !win || !app.value || stage.mode !== 'idle') return;
  const zone = e.currentTarget, H = win.offsetHeight, W = win.offsetWidth;
  const behind = () => scene.value.parts().screen.querySelector('.home-screen');
  let x0 = e.clientX, y0 = e.clientY, moved = false;
  const samples = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }];
  if (back) { // caught on its way back: from right there
    const m = new DOMMatrix(getComputedStyle(win).transform), finger = fingerAt({ x: m.e, s: m.a }, H);
    x0 -= finger.dx; y0 -= finger.dy; moved = true;
    back.forEach((a) => a.cancel()); back = null;
  }
  drag = new AbortController();
  const on = { signal: drag.signal };
  zone.setPointerCapture(e.pointerId);
  const put = (ev) => {
    const at = follow(ev.clientX - x0, ev.clientY - y0, H);
    swiped = { at, v: { x: 0, y: 0 } };
    Object.assign(win.style, drawn(at, H, W), { zIndex: 1 });
    Object.assign(behind()?.style || {}, behindAt(at.p));
  };
  if (moved) put(e);
  zone.addEventListener('pointermove', (ev) => {
    if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
    moved = lifted.value = true;
    samples.push({ t: ev.timeStamp, x: ev.clientX, y: ev.clientY });
    put(ev);
  }, on);
  const up = (ev) => {
    drag.abort(); drag = null;
    if (!moved) { if (ev.type === 'pointerup') router.push('/'); return; } // a click on the bar
    const at = swiped.at, v = speed(samples, ev.timeStamp);
    if (ev.type === 'pointerup' && goesHome(ev.clientY - y0, H, v.y)) {
      swiped = { at, v };
      return router.push('/');
    }
    const frames = reduced() ? [at, { x: 0, y: 0, s: 1 }] : spring(at, { x: 0, y: 0, s: 1 }, v, 380);
    const ms = reduced() ? 1 : 380;
    Object.assign(win.style, { transform: '', clipPath: '' });
    swiped = null;
    back = [win.animate(frames.map((f) => drawn(f, H, W)), { duration: ms })];
    if (behind()) back.push(behind().animate([behindAt(at.p), behindAt(0)], { duration: ms, easing: 'ease-out', fill: 'forwards' }));
    const mine = back;
    back[0].finished.then(() => { if (back === mine) { letGo(); win.style.zIndex = ''; } }, () => {});
  };
  zone.addEventListener('pointerup', up, on);
  zone.addEventListener('pointercancel', up, on);
}

const mobile = () => !matchMedia('(min-width: 641px) and (min-height: 561px)').matches;

// Opening something to read it: put the phone down on the way. The URL first
// remembers this item, so Back returns to it.
async function read(target) {
  const token = begin('down');
  if (!token) return; // one at a time
  // a trip's photo or a book's cover goes with you to the page
  const { screen } = scene.value.parts();
  const img = ['trips', 'books'].includes(app.value) && !reduced() && screen.querySelector(`[data-key="${CSS.escape(target.key)}"] .card__image img`);
  const photo = img && img.complete && img.naturalWidth ? takeOff(img, app.value === 'trips' && !mobile() ? screen.offsetWidth * 0.106 : 0) : null;
  try {
    stage.expect = '/';
    await router.replace({ query: { ...(app.value && { app: app.value }), item: target.key } });
    const to = router.resolve(target.to);
    stage.expect = to.path;
    // fetched while the phone goes down, so the page is there when the lean
    // ends; if it fails here, the navigation itself tries again and says so
    loadRouteLocation(to).catch(() => {});
    loadEntry(to);
    await playPutDown(scene.value.parts(), putDown({ repeat: stage.puts > 0 || Boolean(photo), reduced: reduced() }), { // following a photo, no pause on the desk
      photo,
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
  } catch (e) {
    photo?.drop();
    throw e;
  } finally {
    end(token);
  }
}

// the phone has woken up (HomeScreen.vue), or an app is open already
let waking = 0;
watch(app, wakeUp);
onBeforeUnmount(() => { clearTimeout(waking); wakeUp(); });

// Picked up from a page (ReadingLayout began it): play it, then go back to the phone.
onMounted(async () => {
  stage.plain = false; // on the phone again
  waking = setTimeout(wakeUp, 1400);
  mounted.value = true;
  await nextTick(); // the screen shows the app before the phone comes up
  requestAnimationFrame(() => { animating.value = true; });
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

const HOME_TITLE = 'Laijie Ji - Software Developer';
useSeo({
  title: HOME_TITLE,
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
// an open app is its own place: the tab, and a screen reader, say which
useHead({ title: computed(() => (app.value ? `${APPS.find((a) => a.id === app.value).name} - Laijie Ji` : HOME_TITLE)) });
</script>

<style scoped>
/* always there: who he is, and the site without the phone. Over a narrow or
   short window it is a small card; with room it is set large (at the end) */
.site-line {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 3;
  padding: 12px 14px;
  border-radius: 6px;
  background: rgb(241 234 216 / 0.94);
  color: var(--ink);
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
  backdrop-filter: blur(6px);
  transition: opacity 180ms var(--ease-out);
}

/* it leaves with the phone, so it never floats over the desk leaning in */
.site-line--away {
  opacity: 0;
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

.site-line__latest {
  margin: 0 0 8px;
  font: 400 13px/1.45 var(--font-sans);
  color: var(--muted);
}

.site-line__latest .meta-label {
  margin-right: 6px;
  color: var(--accent);
}

.site-line__invite {
  margin: 0 0 8px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
  font: 400 14px/1.45 var(--font-sans);
}

/* a line breaks between the two sentences first */
.site-line__invite > * {
  display: inline-block;
}

.site-line__invite b {
  font-weight: 650;
}

.site-line__lead {
  margin: 0;
  font: 400 13px/1.5 var(--font-sans);
  color: var(--muted);
}

.site-line__links {
  font: 500 14px/1.8 var(--font-sans);
  color: var(--faint);
}

.site-line__lead a,
.site-line__latest a,
.site-line__links a {
  color: var(--navy);
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .site-line__lead a:hover,
  .site-line__latest a:hover,
  .site-line__links a:hover {
    text-decoration-color: currentColor;
  }
}

/* on a phone it is one more widget of the home screen: the tray's glass, width,
   corners and type. Its links are the icons above, and the latest is on /home,
   so neither is repeated */
@media (max-width: 640px), (max-height: 560px) {
  .site-line {
    --ink: #fff;
    --muted: rgb(255 255 255 / 0.88);
    --navy: #fff;
    --accent: var(--sky);
    --line: rgb(255 255 255 / 0.24);
    --focus: #fff;
    --font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif;
    --font-serif: var(--font-sans);
    left: 6.5vw;
    right: 6.5vw;
    bottom: 6.5vw;
    padding: 14px 4.6vw 4px;
    border-radius: 5.6vw;
    background: rgb(16 26 46 / 0.5);
    backdrop-filter: blur(24px) saturate(1.6);
    -webkit-backdrop-filter: blur(24px) saturate(1.6);
    box-shadow: none;
  }

  .site-line__links,
  .site-line__latest {
    display: none;
  }

  /* a finger tall, across the card */
  .site-line__lead a {
    display: flex;
    align-items: center;
    min-height: 44px;
    font-weight: 600;
    text-decoration: none;
  }

  .site-line__lead {
    margin-top: 12px;
    border-top: 1px solid var(--line);
  }

  .site-line__lead a::after {
    content: '';
    width: 7px;
    height: 7px;
    margin-left: auto;
    border: solid currentColor;
    border-width: 2px 2px 0 0;
    rotate: 45deg;
  }
}

/* an icon's menu has the whole screen too */
@media (max-width: 640px), (max-height: 560px) {
  .scene:has(.app-menu) ~ .site-line {
    opacity: 0;
    pointer-events: none;
  }
}

/* on a phone, an open app has the whole screen: the line waits on the home
   screen, only its heading still there for a screen reader */
@media (max-width: 640px), (max-height: 560px) {
  .site-line--app > :not(h1) {
    visibility: hidden;
  }

  .site-line.site-line--app {
    position: absolute;
    top: 0;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

/* too short for a corner card (a laptop zoomed in, a phone on its side): it
   waits below the screen, one scroll down, instead of covering the apps */
@media (max-height: 560px) {
  .site-line {
    position: absolute;
    top: 100dvh;
    left: 0;
    right: 0;
    bottom: auto;
    border-radius: 0;
    background: var(--night);
    padding: 16px max(16px, env(safe-area-inset-left));
  }
}

/* room beside the phone: no card, who he is and what to do here, large, on the
   desk itself. Its light decides the ink; a wash of it keeps the words clear */
@media (min-width: 700px) and (min-height: 561px) and (min-aspect-ratio: 1/1) {
  .site-line {
    --wash: var(--foam);
    /* the phone's left edge (PhoneScene: its middle at 68%, 300 / 650 of its height wide) */
    --phone: calc(68vw - min(21.7vh, 212px));
    --text: min(420px, calc(var(--phone) - 80px));
    left: max(40px, calc(var(--phone) - 580px)); /* beside the phone, however wide the window */
    right: auto;
    top: 0;
    bottom: 0;
    width: var(--text);
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0;
    background: none;
    box-shadow: none;
    backdrop-filter: none;
  }

  .site-line::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: -1;
    background: linear-gradient(90deg, color-mix(in srgb, var(--wash) 94%, transparent) calc(max(40px, var(--phone) - 580px) + var(--text)), transparent var(--phone));
    pointer-events: none;
  }

  .scene[data-light='night'] ~ .site-line {
    --wash: var(--night);
    --ink: var(--foam);
    --muted: var(--on-night-muted);
    --navy: var(--sky);
    --accent: var(--sky);
    --faint: var(--on-night-muted);
    --line: rgb(241 234 216 / 0.3);
  }

  .site-line__name { margin-bottom: 14px; font-size: clamp(52px, 6.4vw, 96px); line-height: 1; letter-spacing: -0.035em; }
  .site-line__about { margin-bottom: 36px; font-size: clamp(17px, 1.5vw, 21px); }
  .site-line__invite { margin-bottom: 24px; padding: 0; border: 0; font-size: clamp(19px, 1.9vw, 26px); line-height: 1.35; }
  .site-line__lead,
  .site-line__latest { font-size: 15px; }
  .site-line__links { font-size: 16px; }
  .site-line__latest { margin: 20px 0 0; }
}
</style>
