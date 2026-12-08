<template>
  <div v-if="open" class="bag" role="dialog" aria-modal="false" aria-labelledby="bag-title" @pointerdown.stop>
    <div class="bag__head">
      <h2 id="bag-title" class="bag__title">In the bag</h2>
      <span class="bag__sub">what I carry every day</span>
    </div>
    <div class="bag__body">
      <div class="bag__grid" role="listbox" aria-label="Things in the bag">
        <button
          v-for="(item, i) in slots"
          :key="i"
          :ref="(b) => (buttons[i] = b)"
          type="button"
          class="slot"
          :class="{ 'slot--on': i === sel, 'slot--empty': !item }"
          role="option"
          :aria-selected="i === sel"
          :aria-label="item ? item.name : 'empty'"
          :disabled="!item"
          @click="sel = i"
          @dblclick="use"
        >
          <img v-if="item && icons[item.id]" :src="icons[item.id]" alt="" width="48" height="48" />
        </button>
      </div>
      <div class="bag__detail" aria-live="polite">
        <b>{{ current.name }}</b>
        <span>{{ current.sub }}</span>
        <button v-if="current.opens" type="button" class="bag__use" @click="use">Open <kbd>E</kbd></button>
        <button v-else-if="current.music" type="button" class="bag__use" :aria-pressed="music" @click="use">{{ music ? 'Stop the music' : 'Put some music on' }} <kbd>E</kbd></button>
        <i v-else>just carried</i>
      </div>
    </div>
    <p class="bag__foot">1-3 choose | E open | I or Esc close</p>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { ITEMS } from '../../house/sprites/items.js';
import { makeSprite } from '../../house/pixel.js';
import { unlockSound, audio } from '../../house/ring.js';
import { playing, startMusic, stopMusic, setMusic } from '../../house/music.js';

const props = defineProps({ open: Boolean });
const emit = defineEmits(['close']);
const router = useRouter();

const SLOTS = 8;
const slots = Array.from({ length: SLOTS }, (_, i) => ITEMS[i] || null);
const sel = ref(0);
const current = computed(() => ITEMS[sel.value]);
const buttons = [];
const icons = ref({});

onMounted(() => {
  icons.value = Object.fromEntries(ITEMS.map((it) => [it.id, makeSprite(it.icon.w, it.icon.h, (p) => it.icon.draw(p)).toDataURL()]));
});

const music = ref(false);
watch(() => props.open, () => (music.value = playing()));

function use() {
  const it = current.value;
  if (it.music) {
    unlockSound(); // a key press or a tap: sound may start now
    if (playing()) stopMusic(); else startMusic(audio());
    music.value = playing();
    setMusic(music.value);
    return;
  }
  if (!it.opens) return;
  emit('close');
  router.push(it.opens);
}

function onKey(e) {
  if (!props.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code];
  if (n !== undefined) sel.value = n;
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') sel.value = Math.min(ITEMS.length - 1, sel.value + 1);
  else if (e.code === 'ArrowLeft' || e.code === 'KeyA') sel.value = Math.max(0, sel.value - 1);
  else if (e.code === 'KeyE' || (e.code === 'Enter' && e.target?.tagName !== 'BUTTON')) use();
  else return;
  e.preventDefault();
  buttons[sel.value]?.focus();
}

watch(() => props.open, async (on) => { if (on) { await nextTick(); buttons[sel.value]?.focus(); } });
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<style scoped>
.bag {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(620px, calc(100vw - 24px));
  z-index: 4;
  pointer-events: auto;
  background: var(--frame);
  border: 2px solid var(--gold);
  box-shadow: 0 0 0 4px rgb(18 14 30 / 0.7), 0 20px 50px rgb(0 0 0 / 0.5);
  padding: 18px 20px 14px;
  color: var(--gold-light);
}

.bag__head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 14px;
}

.bag__title {
  font: 400 17px/1 'Silkscreen', var(--font-mono);
  color: var(--gold-light);
}

.bag__sub {
  font: 400 13px/1 var(--font-mono);
  color: #d6ccb4;
}

.bag__body {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: start;
}

.bag__grid {
  display: grid;
  grid-template-columns: repeat(4, 60px);
  gap: 6px;
}

.slot {
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  padding: 0;
  background: var(--panel-paper);
  border: 2px solid #c9b48c;
  cursor: pointer;
}

.slot img {
  image-rendering: pixelated;
}

.slot--on {
  border-color: var(--panel-ink);
  box-shadow: inset 0 0 0 2px var(--panel-ink);
}

.slot--empty {
  cursor: default;
  background: #d9cdb2;
  border-color: #b8a985;
}

.bag__detail b {
  display: block;
  font: 400 15px/1.3 'Silkscreen', var(--font-mono);
  color: var(--gold-light);
  margin-bottom: 6px;
}

.bag__detail span {
  display: block;
  font: 400 14px/1.5 var(--font-mono);
  color: #eee4cc;
}

.bag__detail i,
.bag__use {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font: 400 13px/1 var(--font-mono);
  font-style: normal;
  color: #b8e6bf;
}

.bag__use {
  min-height: 44px;
  padding: 0 14px;
  background: var(--panel-paper);
  color: var(--panel-ink);
  border: 2px solid var(--gold);
  cursor: pointer;
}

.bag__use kbd {
  font: inherit;
  font-size: 11px;
  padding: 1px 4px;
  border: 1px solid rgb(42 35 48 / 0.4);
}

.bag__foot {
  font: 400 12px/1 var(--font-mono);
  color: #b3a98f;
  margin-top: 14px;
}

@media (max-width: 560px) {
  .bag__body {
    grid-template-columns: 1fr;
  }
}
</style>
