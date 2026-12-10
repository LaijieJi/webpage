<template>
  <div class="stage" :class="{ 'stage--behind': panelOpen }" :inert="panelOpen || undefined">
    <!-- the house in WebGL, or drawn flat when WebGL can't run -->
    <canvas v-show="tier === 'full' || tier === 'lite'" ref="glCanvas" class="stage__gl" aria-hidden="true" @pointerdown="onPointer" />
    <div v-if="tier === 'static'" class="flat">
      <h2 class="visually-hidden">{{ flatRoom.name }}</h2>
      <div class="flat__room" :style="{ height: `${flatLayout.height}px` }">
        <canvas ref="flatCanvas" class="flat__canvas" :width="flatWidth" :height="flatLayout.height" aria-hidden="true" />
        <button
          v-for="spot in flatLayout.items"
          :key="spot.kind + spot.item.id"
          type="button"
          class="flat__spot"
          :style="{ left: `${spot.x}px`, top: `${spot.y}px`, width: `${spot.w}px`, height: `${spot.h}px` }"
          :aria-label="labelFor(spot)"
          :title="labelFor(spot)"
          @click="useFlat(spot)"
        />
      </div>
    </div>

    <!-- everything in the room as a list, for whoever doesn't walk: hidden
         until a keyboard reaches it -->
    <nav v-if="tier === 'full' || tier === 'lite'" class="things" :aria-label="`Things in the ${flatRoom.name.toLowerCase()}`">
      <ul>
        <li v-for="spot in flatLayout.items" :key="spot.kind + spot.item.id">
          <button type="button" @click="useFlat(spot)">{{ labelFor(spot) }}</button>
        </li>
      </ul>
    </nav>

    <!-- the walk between the flat and the garage, in a line -->
    <p class="via" :class="{ 'via--on': via }" role="status">{{ via }}</p>

    <div v-if="near && tagAt && toast?.id !== near.id" ref="tagEl" class="tag paper-card" :style="{ left: `${tagAt.x}px`, top: `${tagAt.y}px` }" aria-hidden="true">
      <b class="paper-name">{{ near.name }}</b>
      <span v-if="near.sub">{{ near.sub }}</span>
      <i><kbd class="paper-key">E</kbd> {{ near.kind === 'door' ? 'to go' : near.opens ? 'to open' : 'to look' }}</i>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ near ? `${near.name}. ${near.sub || ''}` : '' }}</p>

    <p class="toast paper-card" :class="{ 'toast--on': toast }" role="status">
      <template v-if="toast"><b class="paper-name">{{ toast.name }}</b> <span v-if="toast.sub">{{ toast.sub }}</span> <i v-if="toast.more">{{ toast.more }}</i></template>
    </p>

    <HouseIndex v-model:open="indexOpen" :room="room" @room="goRoom" />

    <button v-if="tier" type="button" class="bagbtn paper-card" @click="bagOpen = !bagOpen" :aria-expanded="bagOpen">
      <img v-if="bagIcon" :src="bagIcon" alt="" width="42" height="36" /> Bag <kbd class="paper-key">I</kbd>
    </button>
    <BagInventory :open="bagOpen" @close="bagOpen = false" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import HouseIndex from './HouseIndex.vue';
import BagInventory from './BagInventory.vue';
import { usePanel } from '../../composables/usePanel.js';
import { ROOMS, subOf, actionFor, doorLabel } from '../../house/rooms.js';
import { shouldHandleKey, inputDir } from '../../house/walk.js';
import { pickTier, watchFrames } from '../../house/quality.js';
import { loadSpot, saveSpot } from '../../house/spot.js';
import { layoutFlat, drawFlat } from '../../house/flat.js';
import { momentFrom } from '../../house/time.js';
import { lightNote } from '../../house/sky.js';
import { lightLine } from '../../house/hud.js';
import { pinFor } from '../../house/pins.js';
import { phoneAwake } from '../../house/phone.js';
import { ringOnce, unlockSound } from '../../house/ring.js';
import { stopMusic } from '../../house/music.js';
import { makeSprite } from '../../house/pixel.js';
import { shelfCount } from '../../data/shelf.js';
import photoEntries from '../../data/photography.js';
import { photoMedia } from '../../data/photoMedia.js';
import { pragueImg } from '../../data/media.js';

const router = useRouter();
const { panelOpen, closePanel } = usePanel();

const tier = ref(null); // null until mounted: the prerendered page has no house
const glCanvas = ref(null);
const flatCanvas = ref(null);
const room = ref('entrance');
const near = ref(null);
const tagAt = ref(null);
const tagEl = ref(null);
const toast = ref(null);
const bagOpen = ref(false);
const indexOpen = ref(false);
const bagIcon = ref('');
const flatWidth = ref(960);

let house = null, keys = new Set(), raf = 0, toastTimer = 0, noteTimer = 0, resizeObs = null;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => momentFrom(window.location.search);

const data = {
  books: shelfCount,
  pins: photoEntries.map((e) => pinFor(photoMedia[e.slug]?.coords)).filter(Boolean),
  prague: null
};

/* ---- what happens in the house ---- */
const via = ref('');
let viaTimer = 0;
function walk(line) {
  via.value = line;
  clearTimeout(viaTimer);
  viaTimer = setTimeout(() => (via.value = ''), 1700);
}
function show(t) {
  toast.value = t;
  armToast(t.more ? 6000 : 2600); // time to use it again
}
// a note's time only runs while the tab is seen: switch away and it is still there when you come back
let toastLeft = 0, toastFrom = 0;
function armToast(ms) {
  clearTimeout(toastTimer);
  toastLeft = ms; toastFrom = performance.now();
  toastTimer = setTimeout(() => (toast.value = null), ms);
}
function onVisibility() {
  if (!toast.value) return;
  if (document.visibilityState === 'hidden') { clearTimeout(toastTimer); toastLeft -= performance.now() - toastFrom; }
  else armToast(Math.max(800, toastLeft));
}
// an object: open it, show its note, or (used again while its note shows) follow the note's link
function useThing(item) {
  const a = actionFor(item, toast.value?.id);
  if (a.open) { toast.value = null; open(a.open); } else show(a.show);
}
const open = (route) => router.push(route);

/* ---- the phone: rings once a visit, the first time you're in the entrance
   after pressing or tapping anything (browsers allow sound only then), and
   only during Valencia's waking hours ---- */
const RANG = 'lj-phone-rang';
let heard = false;
function maybeRing() {
  if (!heard || room.value !== 'entrance' || panelOpen.value || !phoneAwake(now())) return;
  try {
    if (sessionStorage.getItem(RANG)) return;
    sessionStorage.setItem(RANG, '1');
  } catch { /* storage blocked: it may ring again next visit */ }
  ringOnce();
  house?.ring();
}
// every key or tap keeps sound unlocked (Safari may suspend it again)
function onGesture() {
  unlockSound();
  if (heard) return;
  heard = true;
  maybeRing();
}

function goRoom(id) {
  if (!ROOMS[id]?.built) return;
  indexOpen.value = false;
  if (panelOpen.value) closePanel();
  room.value = id;
  if (house) house.enterRoom(id);
  else maybeRing();
  saveSpot({ room: id, x: 0, z: ROOMS[id].d / 2 - 1.5, view: 'front', flip: false });
}

/* ---- flat house (no WebGL) ---- */
const flatRoom = computed(() => ROOMS[room.value]);
const flatLayout = computed(() => layoutFlat(flatRoom.value, flatWidth.value));
const labelFor = (spot) => {
  if (spot.kind === 'door') { const { name, sub } = doorLabel(spot.item); return `${name}: ${sub}`; }
  return [spot.item.name, subOf(spot.item, data)].filter(Boolean).join(': ');
};
function useFlat({ kind, item }) {
  if (kind === 'door') {
    if (ROOMS[item.to].built) { if (item.via) walk(item.via); goRoom(item.to); }
    else show({ name: 'Still being furnished', sub: ROOMS[item.to].name });
  } else useThing(item);
}
async function drawFlatRoom() {
  await nextTick();
  if (flatCanvas.value) drawFlat(flatCanvas.value.getContext('2d'), flatRoom.value, data, flatLayout.value);
}
function startFlat() {
  house?.dispose();
  house = null;
  near.value = null;
  tier.value = 'static';
  flatWidth.value = Math.min(1100, window.innerWidth - 24);
  if (!panelOpen.value) indexOpen.value = true; // with no character, the index is the way round
  drawFlatRoom();
}
watch([room, flatWidth], () => { if (tier.value === 'static') drawFlatRoom(); });

/* ---- the 3D house ---- */
function hasWebGL() {
  try { return Boolean(document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl')); } catch { return false; }
}

async function startScene(level, spot) {
  try {
    await mountScene(level, spot);
  } catch {
    // a chunk gone after a redeploy, or a WebGL context the browser won't give:
    // the flat house, never a blank one
    house?.dispose?.();
    startFlat();
  }
}

async function mountScene(level, spot) {
  const { createHouse } = await import('../../house/scene.js');
  tier.value = level;
  await nextTick();
  house = createHouse(glCanvas.value, {
    tier: level,
    reducedMotion: reduced(),
    data,
    start: spot,
    now,
    onNear: (n) => { near.value = n; },
    onOpen: open,
    onLook: (t) => (t.kind === 'object' ? useThing(t) : show(t)),
    onRoom: (id) => { room.value = id; maybeRing(); },
    onSpot: (s) => saveSpot(s),
    onLost: startFlat,
    onVia: walk
  });
  const fit = () => house?.resize(glCanvas.value.clientWidth, glCanvas.value.clientHeight);
  resizeObs = new ResizeObserver(fit);
  resizeObs.observe(glCanvas.value);
  fit();
  if (panelOpen.value) house.pause(true);
  // too slow for this device? step down once: full → lite → flat
  let last = performance.now();
  const feed = watchFrames(() => {
    const s = loadSpot();
    house.dispose(); house = null; resizeObs.disconnect();
    if (level === 'full') startScene('lite', s); else startFlat();
  });
  const watchLoop = (t) => {
    if (!house) return;
    if (!panelOpen.value && document.visibilityState === 'visible') feed(t - last);
    if (!house) return; // feed may have just stepped down to a lighter house
    last = t;
    if (near.value) {
      // centred over the thing, but never past the edge of the screen
      const at = house.project(near.value), half = (tagEl.value?.offsetWidth || 0) / 2 + 8, tall = (tagEl.value?.offsetHeight || 0) + 16;
      tagAt.value = at && { x: Math.max(half, Math.min(window.innerWidth - half, at.x)), y: Math.max(tall, at.y) };
    }
    raf = requestAnimationFrame(watchLoop);
  };
  raf = requestAnimationFrame(watchLoop);
}

function onPointer(e) {
  if (!house || panelOpen.value) return;
  const r = glCanvas.value.getBoundingClientRect();
  house.walkTo(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}

/* ---- keys ---- */
function onKeyDown(e) {
  const action = shouldHandleKey(e, { panelOpen: panelOpen.value, bagOpen: bagOpen.value, indexOpen: indexOpen.value });
  if (!action) return;
  if (action === 'move') { e.preventDefault(); keys.add(e.code); house?.setDir(inputDir(keys)); return; }
  e.preventDefault();
  if (action === 'interact') house?.interact();
  else if (action === 'bag') { bagOpen.value = !bagOpen.value; indexOpen.value = false; }
  else if (action === 'index') { indexOpen.value = !indexOpen.value; bagOpen.value = false; }
  else if (action === 'close') {
    if (bagOpen.value) bagOpen.value = false;
    else if (indexOpen.value) indexOpen.value = false;
    else if (panelOpen.value) closePanel();
  }
}
function onKeyUp(e) {
  if (keys.delete(e.code)) house?.setDir(inputDir(keys));
}
const stopWalking = () => { keys.clear(); house?.setDir({ x: 0, z: 0 }); };

watch(panelOpen, (on) => {
  stopWalking();
  bagOpen.value = false;
  if (on) indexOpen.value = false; // under the panel it would swallow the first Esc
  else maybeRing();
  house?.pause(on);
});

onMounted(async () => {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', stopWalking);
  window.addEventListener('pointerdown', onGesture);
  window.addEventListener('keydown', onGesture);
  document.addEventListener('visibilitychange', onVisibility);
  // underground, the light has nothing to do with the sky
  const updateNote = () => (lightLine.value = ROOMS[room.value]?.underground ? lightNote(now()).replace(/^[^|]+/, 'under the street ').replace(/[^|]+$/, ' strip lights') : lightNote(now()));
  watch(room, updateNote);
  updateNote();
  noteTimer = setInterval(updateNote, 60000);
  bagIcon.value = makeSprite(14, 12, (p) => {
    p.rect(0, 2, 14, 10, '#b9925e'); p.rect(0, 2, 14, 4, '#93703f'); p.rect(0, 2, 14, 1, '#b08a54'); p.px(7, 6, '#e6c46a');
    p.rect(3, 0, 8, 1, '#4a3424'); p.px(2, 1, '#4a3424'); p.px(11, 1, '#4a3424');
  }).toDataURL();

  const spot = loadSpot();
  if (spot) room.value = spot.room;
  const level = pickTier({
    webgl: hasWebGL(),
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    cores: navigator.hardwareConcurrency || 4,
    saveData: Boolean(navigator.connection?.saveData)
  });
  if (level === 'static') { startFlat(); return; }
  // the photo in the frame, before the room is drawn (but never wait long)
  const src = pragueImg.small; // 33 KB, not the 390 KB photo
  if (src) data.prague = await Promise.race([
    new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }),
    new Promise((res) => setTimeout(() => res(null), 1500))
  ]);
  startScene(level, loadSpot()); // read again: a room picked in the index while waiting counts
});

onBeforeUnmount(() => {
  stopMusic(); // the house is gone; the choice stays remembered
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
  window.removeEventListener('blur', stopWalking);
  window.removeEventListener('pointerdown', onGesture);
  window.removeEventListener('keydown', onGesture);
  document.removeEventListener('visibilitychange', onVisibility);
  cancelAnimationFrame(raf);
  clearInterval(noteTimer);
  resizeObs?.disconnect();
  house?.dispose();
});
</script>

<style scoped>
.stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: var(--frame-deep);
  transition: filter 0.3s var(--ease-out);
}

.stage--behind {
  filter: blur(4px) brightness(0.65);
}

.stage__gl {
  display: block;
  width: 100%;
  height: 100%;
  cursor: pointer;
  touch-action: none;
}

.flat {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}

.flat__room {
  position: relative;
}

.flat__canvas {
  display: block;
  image-rendering: pixelated;
}

.flat__spot {
  position: absolute;
  background: transparent;
  border: 2px solid transparent;
  cursor: pointer;
}

.flat__spot:focus-visible {
  border-color: var(--gold-light);
}

@media (hover: hover) and (pointer: fine) {
  .flat__spot:hover {
    border-color: var(--gold-light);
  }
}

.things {
  position: absolute;
  left: 50%;
  top: 72px; /* clear of the name card and the index */
  translate: -50% 0;
  z-index: 3;
}

.things:not(:focus-within) {
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.things ul {
  list-style: none;
  margin: 0;
  padding: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: min(720px, calc(100vw - 32px));
  background: var(--panel-paper);
  border: 1px solid var(--gold);
  border-radius: 3px;
}

.things button {
  min-height: 40px;
  padding: 0 12px;
  font: 400 13px/1.2 var(--font-mono);
  color: var(--panel-ink);
  background: var(--panel-paper);
  border: 1px solid var(--gold);
  cursor: pointer;
}


.tag {
  position: absolute;
  transform: translate(-50%, calc(-100% - 8px));
  pointer-events: none;
  white-space: nowrap;
  max-width: calc(100vw - 16px);
  padding: 9px 14px 10px;
}

.tag b {
  display: block;
}

.tag span {
  display: block;
  white-space: normal; /* a long line wraps rather than run off a phone */
  font: 400 12px/1.4 var(--font-mono);
  color: var(--muted);
}

.tag i {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font: 400 12px/1 var(--font-mono);
  font-style: normal;
  color: var(--panel-faint);
}

.toast {
  position: absolute;
  left: 50%;
  top: 20px;
  width: max-content;
  max-width: min(560px, calc(100vw - 32px));
  transform: translate(-50%, -8px);
  opacity: 0;
  pointer-events: none;
  padding: 11px 16px;
  font: 400 13px/1.45 var(--font-mono);
  transition: opacity 0.15s var(--ease-out), transform 0.15s var(--ease-out); /* leaving: quick */
}

/* below the name card and the index, where those would cover it */
@media (max-width: 1000px) {
  .toast {
    top: 96px;
  }
}

.toast--on {
  opacity: 1;
  transform: translate(-50%, 0);
  transition-duration: 0.25s; /* arriving */
}

.toast b {
  margin-right: 6px;
}

.via {
  position: absolute;
  inset: 0;
  z-index: 5; /* over the tags while you walk */
  display: grid;
  place-items: center;
  margin: 0;
  background: var(--frame-deep);
  color: #eee4cc;
  font: italic 400 clamp(20px, 3vw, 30px) / 1.3 var(--font-serif);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s var(--ease-out);
}

.via--on {
  opacity: 1;
  transition-duration: 0.15s;
}

.toast i {
  display: block;
  margin-top: 6px;
  font: 400 12px/1 var(--font-mono);
  font-style: normal;
  color: var(--panel-faint);
}

.bagbtn {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 4px 12px 4px 8px;
  font: 400 13px/1 var(--font-mono);
  cursor: pointer;
}

.bagbtn img {
  image-rendering: pixelated;
}


</style>
