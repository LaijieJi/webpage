<template>
  <!-- His phone, over his desk. Only the phone's screen is
       content; the rest is decoration, hidden from screen readers. On a
       phone, the drawing goes and the visitor's own phone is the screen. -->
  <div ref="root" class="scene" :data-light="light">
    <div class="scene__art" aria-hidden="true">
      <DeskArt :light="light" />
    </div>
    <div ref="held" class="scene__held">
      <div class="phone">
        <div ref="screen" class="phone__screen" :class="`phone__screen--${tone}`">
          <slot name="screen" />
          <!-- the phone's own chrome, as an iPhone draws it: the time, the
               Dynamic Island, signal, Wi-Fi and battery; the home indicator -->
          <div class="status" aria-hidden="true">
            <span class="status__time">{{ time }}</span>
            <span class="status__island"></span>
            <span class="status__icons">
              <svg viewBox="0 0 18 12" class="status__signal"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
              <svg viewBox="0 0 18 13" class="status__wifi"><path d="M9 12.2 6.454 9.654A3.6 3.6 0 0 1 11.546 9.654ZM3.626 6.826A7.6 7.6 0 0 1 14.374 6.826L12.818 8.382A5.4 5.4 0 0 0 5.182 8.382ZM.798 4A11.6 11.6 0 0 1 17.202 4L15.647 5.553A9.4 9.4 0 0 0 2.353 5.553Z" /></svg>
              <svg viewBox="0 0 27 13" class="status__battery"><rect x=".5" y=".5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="17" height="9" rx="2.2" /><path d="M25 4.5v4a2.2 2.2 0 0 0 0-4z" opacity="0.4" /></svg>
            </span>
          </div>
          <!-- with an app open, swiping up from here (or clicking it) goes home; its Home link does the same -->
          <div class="home-bar" :class="{ 'home-bar--live': open }" aria-hidden="true" @pointerdown="$emit('grab', $event)" @wheel.passive="$emit('nudge', $event)"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

// light: white chrome over a dark screen; dark: black over a light one
const props = defineProps({ tone: { type: String, default: 'light' }, open: { type: Boolean, default: false } }); // open: an app is
defineEmits(['grab', 'nudge']);
import DeskArt from './DeskArt.vue';
import { lightAt, phoneTime } from '../../data/phone.js';


const root = ref(null), held = ref(null), screen = ref(null);

// the desk's light, Valencia's hour: prerendered as morning, the visitor's
// moment once running, checked again every ten minutes
const light = ref('morning');
let lightTimer = 0;
onMounted(() => {
  const set = () => { light.value = lightAt(new Date()); };
  set();
  lightTimer = setInterval(set, 10 * 60 * 1000);
});
onBeforeUnmount(() => clearInterval(lightTimer));

// what the transition moves
function parts() {
  const el = root.value;
  return {
    scene: el,
    art: el.querySelector('.scene__art'),
    layers: [...el.querySelectorAll('.layer, .haze')],
    held: held.value,
    screen: screen.value,
    laptop: el.querySelector('.laptop-screen')
  };
}
defineExpose({ parts });

// near things on the desk drift a little more than far ones as the pointer
// moves; the phone turns a degree or two to face it. With an app open it lies flat (lean: 0), so it reads as it should
let raf = 0, tx = 0, ty = 0, x = 0, y = 0, lean = 0, last = 0, drifts = [];
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
const onMove = (e) => {
  if (e.pointerType === 'touch') return; // a tap is not a glance around
  tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
  run();
};
function tick(now) {
  // the same glide at any refresh rate: 6% of the way every 60th of a second
  const k = 1 - 0.94 ** ((now - last) / (1000 / 60));
  last = now;
  const flat = props.open ? 0 : 1;
  x += (tx - x) * k; y += (ty - y) * k; lean += (flat - lean) * k;
  // by depth, so the night's glow layer moves with the laptop it lights
  drifts.forEach((l) => { const i = +l.dataset.depth; l.style.translate = `${(-x * (0.05 + i * 0.05) * 24).toFixed(2)}px ${(-y * (0.05 + i * 0.05) * 14).toFixed(2)}px`; });
  const phone = held.value.firstElementChild;
  phone.style.transform = lean < 0.005 ? '' : `perspective(1600px) rotateX(${(-y * 3 * lean).toFixed(3)}deg) rotateY(${(x * 4.5 * lean).toFixed(3)}deg)`;
  // settled: rest until the pointer moves again
  raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(flat - lean) > 0.0005 ? requestAnimationFrame(tick) : 0;
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(min-width: 641px) and (min-height: 561px)').matches) return;
  drifts = root.value.querySelectorAll('.drift');
  addEventListener('pointermove', onMove);
});
watch(() => props.open, () => { if (lean || raf) run(); });
onBeforeUnmount(() => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); });

// the status bar's clock: his phone's time, the way an iPhone shows it (9:41)
const time = ref('');
let tickClock = 0;
const setTime = () => { time.value = phoneTime(new Date()); };
onMounted(() => { setTime(); tickClock = setInterval(setTime, 15000); });
onBeforeUnmount(() => clearInterval(tickClock));
</script>

<style scoped>
.scene {
  position: fixed;
  inset: 0;
  overflow: clip; /* never scrolled, not even by a script */
  background: #e6d6b5;
}

.scene__art {
  position: absolute;
  inset: 0;
}

/* out of focus while you look at the phone: the further, the softer */
.scene :deep(.layer),
.scene :deep(.haze) {
  transition: filter 0.4s var(--ease-out);
}
.scene :deep(.layer[data-depth='0']) { filter: blur(13px); }
.scene :deep(.layer[data-depth='1']) { filter: blur(11px); }
.scene :deep(.layer[data-depth='2']) { filter: blur(9px); }
.scene :deep(.layer[data-depth='3']),
.scene :deep(.layer[data-depth='4']),
.scene :deep(.layer[data-depth='5']) { filter: blur(7px); }

/* the phone */
.scene__held {
  position: absolute;
  left: 50%;
  inset-block: 0;
  margin-block: auto;
  height: min(94vh, 920px);
  aspect-ratio: 300 / 650;
  transform: translateX(-50%); /* upright: easy to read */
  will-change: transform, opacity, filter;
}

.phone {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 13% / 6%;
  padding: 2.6%;
  background: linear-gradient(90deg, #3a3a40, #141416 8%, #141416 92%, #34343a);
  box-shadow: 0 30px 60px rgb(0 0 0 / 0.35);
}

.phone__screen {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 10.6% / 4.9%;
  clip-path: inset(0 round 10.6% / 4.9%); /* the radius alone lets go of the corners while an app opens */
  background: var(--foam);
  will-change: transform, filter;
  /* sized like an iPhone 15 Pro's 393pt-wide screen: 1cqw is about 4pt */
  container-type: size;
  --ios: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif;
  --top: 13.5cqw;     /* under the status bar and the island */
  --bottom: 8.5cqw;   /* over the home indicator */
  --chrome: #fff;
}

.phone__screen--dark {
  --chrome: #000;
}

/* each screen fills it; while one gives way to the next they lie on top of each other */
.phone__screen > :not(.status, .home-bar) {
  position: absolute;
  inset: 0;
}

.status {
  position: absolute;
  inset: 0 0 auto;
  z-index: 5;
  height: 13.5cqw;
  display: grid;
  grid-template-columns: 1fr 31cqw 1fr;
  align-items: center;
  padding: 0 7cqw;
  color: var(--chrome);
  font: 600 4.2cqw/1 var(--ios);
  letter-spacing: -0.01em;
  pointer-events: none;
  transition: color 0.3s;
}

.status__time {
  justify-self: center;
  padding-right: 2cqw;
  font-variant-numeric: tabular-nums;
}

.status__island {
  justify-self: center;
  width: 31cqw;
  height: 9.3cqw;
  border-radius: 999px;
  background: #000;
}

.status__icons {
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 1.4cqw;
  padding-left: 2cqw;
}

.status__icons svg {
  height: 3cqw;
  fill: currentColor;
}

.status__battery {
  height: 3.2cqw !important;
}

/* what a finger can take hold of; the bar itself is drawn inside it */
.home-bar {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: 0;
  width: 60cqw;
  height: 7.5cqw;
  translate: -50% 0;
  pointer-events: none;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}

.home-bar::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2cqw;
  width: 35cqw;
  height: 1.3cqw;
  translate: -50% 0;
  border-radius: 999px;
  background: var(--chrome);
  opacity: 0.85;
  transition: background-color 0.3s, scale 0.2s var(--ease-out);
}

.home-bar--live {
  pointer-events: auto;
  cursor: grab;
}

.home-bar--live:active {
  cursor: grabbing;
}

@media (hover: hover) and (pointer: fine) {
  .home-bar--live:hover::after {
    scale: 1.06 1.5;
  }
}

/* room beside it: his name and the invitation on the left (HomeView's .site-line) */
@media (min-width: 700px) and (min-height: 561px) and (min-aspect-ratio: 1/1) {
  .scene__held {
    left: 68%;
  }
}

/* upright, like a tablet: the card is under the phone, not over its dock */
@media (min-width: 641px) and (min-height: 561px) and (max-aspect-ratio: 9999/10000), (min-width: 641px) and (max-width: 699px) and (min-height: 561px) {
  .scene__held {
    inset-block: 16px 236px;
    height: auto;
    max-height: 920px;
  }
}

/* a phone, or a screen too short for the drawing (a laptop zoomed in): no
   drawing, the visitor's screen is the phone's screen */
@media (max-width: 640px), (max-height: 560px) {
  .scene__art {
    display: none;
  }

  .scene__held {
    inset: 0;
    height: auto;
    transform: none;
    aspect-ratio: auto;
  }

  .phone {
    padding: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }

  .phone__screen {
    margin: 0 auto;
    border-radius: 0;
    clip-path: none;
    overflow-y: auto; /* what does not fit scrolls, never clipped */
    --top: env(safe-area-inset-top, 0px);
    --bottom: calc(env(safe-area-inset-bottom, 0px) + 28px); /* room for the bar */
  }

  /* the visitor's own phone draws its status bar and its home indicator; an
     open app has a bar of its own to swipe up from */
  .status,
  .home-bar:not(.home-bar--live) {
    display: none;
  }

  .home-bar {
    bottom: env(safe-area-inset-bottom, 0px);
    height: 30px;
  }

  .home-bar::after {
    bottom: 8px;
    height: 5px;
  }
}

/* short and wide: everything on the screen is sized by its width, so it stays a phone's */
@media (max-height: 560px) {
  .scene {
    background: var(--night);
  }

  .phone__screen {
    max-width: 420px;
  }
}
</style>
