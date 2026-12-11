<template>
  <!-- His hand holding his phone over his desk. Only the phone's screen is
       content; the rest is decoration, hidden from screen readers. On a
       phone, the drawing goes and the visitor's own phone is the screen. -->
  <div ref="root" class="scene">
    <div class="scene__art" aria-hidden="true">
      <DeskArt />
    </div>
    <div ref="held" class="scene__held">
      <HandArt />
      <div class="phone">
        <div ref="screen" class="phone__screen">
          <slot name="screen" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import DeskArt from './DeskArt.vue';
import HandArt from './HandArt.vue';


const root = ref(null), held = ref(null), screen = ref(null);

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

// near things drift a little more than far ones as the pointer moves; the phone barely
let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
const onMove = (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
function tick() {
  x += (tx - x) * 0.06; y += (ty - y) * 0.06;
  const layers = root.value.querySelectorAll('.layer');
  layers.forEach((l, i) => { l.style.translate = `${(-x * (0.05 + i * 0.05) * 24).toFixed(2)}px ${(-y * (0.05 + i * 0.05) * 14).toFixed(2)}px`; });
  held.value.style.translate = `${(-x * 6).toFixed(2)}px ${(-y * 4).toFixed(2)}px`;
  raf = requestAnimationFrame(tick);
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(min-width: 641px)').matches) return;
  addEventListener('pointermove', onMove);
  raf = requestAnimationFrame(tick);
});
onBeforeUnmount(() => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); });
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

/* the phone, held a little below the middle, the hand leaving at the bottom */
.scene__held {
  position: absolute;
  left: 50%;
  top: 7vh;
  height: min(80vh, 720px);
  aspect-ratio: 300 / 650;
  translate: 0 0;
  transform: translateX(-50%) rotate(-2.5deg);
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
  background: var(--foam);
  will-change: transform, filter;
}

/* a phone: no drawing, the visitor's screen is the phone's screen */
@media (max-width: 640px) {
  .scene__art,
  .scene :deep(.hand) {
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
    border-radius: 0;
  }
}
</style>
