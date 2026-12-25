<template>
  <!-- Holding an app's icon (or a right click, or the keyboard's menu key):
       straight to a few things in it. The rest of the screen steps back. -->
  <div ref="el" class="app-menu" @pointerdown.self="outside = true" @click.self="outside && $emit('close')" @contextmenu.prevent>
    <div ref="lift" class="app-menu__icon" :style="spot" aria-hidden="true"></div>
    <div ref="menu" class="app-menu__list" :style="place" role="menu" :aria-label="`${app.name}: ${cuts.label}`" @keydown="onKey">
      <p class="app-menu__label" aria-hidden="true">{{ cuts.label }}</p>
      <a v-for="c in cuts.items" :key="c.title" class="app-menu__item" role="menuitem" tabindex="-1" :href="c.to ? router.resolve(c.to).href : c.href" v-bind="c.out ? { target: '_blank', rel: 'noreferrer' } : {}" @click="go($event, c)">
        <span class="app-menu__title">{{ c.title }}</span>
        <picture v-if="c.image" class="app-menu__thumb">
          <source v-if="c.image.webp" type="image/webp" :srcset="c.image.webp" sizes="40px" />
          <img :src="c.image.src" alt="" decoding="async" :style="c.image.blur && { background: `url(${c.image.blur}) center / cover` }" />
        </picture>
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { shortcuts } from '../../phone/apps.js';

const props = defineProps({ app: { type: Object, required: true }, tile: { type: Object, required: true } });
const emit = defineEmits(['close']);
const router = useRouter();
const cuts = shortcuts(props.app.id);

// closed by a whole tap outside it: gone on the press, the tap would land on the icon
// behind. And not by the end of the press that opened it
let outside = false;

// the icon stays lit where it is; the menu opens on the side with more room
const el = ref(null), lift = ref(null), menu = ref(null);
const spot = ref({}), place = ref({});
onMounted(() => {
  const box = el.value.getBoundingClientRect(), r = props.tile.getBoundingClientRect();
  const left = r.left - box.left, top = r.top - box.top, W = box.width, gap = W * 0.03;
  spot.value = { left: `${left}px`, top: `${top}px` };
  lift.value.append(props.tile.cloneNode(true));
  const width = W * 0.66, x = Math.max(W * 0.05, Math.min(W * 0.95 - width, left));
  const above = top > box.height - top - r.height;
  place.value = {
    left: `${x}px`,
    width: `${width}px`,
    [above ? 'bottom' : 'top']: `${above ? box.height - top + gap : top + r.height + gap}px`,
    transformOrigin: `${left + r.width / 2 - x}px ${above ? '100%' : '0'}`
  };
  menu.value.querySelector('a').focus({ preventScroll: true });
});

function go(e, c) {
  if (c.to && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
    e.preventDefault();
    emit('close', false);
    router.push(c.to);
  } else emit('close');
}

function onKey(e) {
  if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); return emit('close'); }
  const all = [...menu.value.querySelectorAll('a')], i = all.indexOf(document.activeElement);
  const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  all.at(to % all.length).focus({ preventScroll: true });
}
</script>

<style scoped>
.app-menu {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgb(14 22 40 / 0.35);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.app-menu__icon {
  position: absolute;
  pointer-events: none;
}

.app-menu__list {
  position: absolute;
  overflow: hidden;
  border-radius: 4.6cqw;
  background: rgb(28 38 62 / 0.92);
  color: #fff;
  box-shadow: 0 10px 40px rgb(0 0 0 / 0.35), inset 0 0.5px 0 rgb(255 255 255 / 0.25);
  font-family: var(--ios);
}

.app-menu__label {
  margin: 0;
  padding: 3cqw 4cqw 2cqw;
  font: 600 max(11px, 3cqw)/1.2 var(--ios);
  color: var(--sky);
}

.app-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3cqw;
  min-height: max(38px, 11.5cqw);
  padding: 1.6cqw 4cqw;
  border-top: 0.5px solid rgb(255 255 255 / 0.16);
  color: inherit;
  -webkit-tap-highlight-color: transparent;
}

.app-menu__title {
  overflow: hidden;
  font: 400 max(13px, 3.9cqw)/1.25 var(--ios);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.app-menu__thumb {
  flex: none;
  width: 8cqw;
  height: 8cqw;
  overflow: hidden;
  border-radius: 1.6cqw;
}

.app-menu__thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (hover: hover) and (pointer: fine) {
  .app-menu__item:hover {
    background: rgb(255 255 255 / 0.1);
  }
}

.app-menu__item:active {
  background: rgb(255 255 255 / 0.18);
}

.app-menu__item:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -3px;
  border-radius: 3cqw;
}

/* out of the icon, and quicker back into it */
.menu-enter-active,
.menu-leave-active {
  transition: opacity 180ms var(--ease-out);
}

.menu-enter-active .app-menu__list,
.menu-enter-active .app-menu__icon {
  transition: transform 260ms var(--ease-out);
}

.menu-leave-active {
  transition-duration: 130ms;
  pointer-events: none;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

.menu-enter-from .app-menu__list {
  transform: scale(0.6);
}

.menu-enter-from .app-menu__icon {
  transform: scale(0.9);
}

@media (prefers-reduced-motion: reduce) {
  .menu-enter-from .app-menu__list,
  .menu-enter-from .app-menu__icon {
    transform: none;
  }
}
</style>
