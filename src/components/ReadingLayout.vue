<template>
  <!-- Every page you read, in one layout: his name back to the phone, then the page. -->
  <div class="reading" data-reading>
    <header class="reading__bar">
      <button class="reading__back" type="button" @click="pickUpPhone">‹ Pick up the phone</button>
      <router-link class="reading__name" to="/">Laijie Ji</router-link>
    </header>
    <div ref="el" class="reading__page">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { stage, begin } from '../phone/timeline.js';
import { pickUpTarget } from '../phone/apps.js';

const el = ref(null);
const route = useRoute();
const router = useRouter();

// back to the phone, at this page's own item: picked up again if you put it
// down this visit, straight there if you came in from outside
function pickUpPhone() {
  const target = pickUpTarget(route.path, route.hash);
  if (!stage.puts) return router.push(target);
  if (!begin('up')) return;
  stage.target = target; // App mounts the phone under the page; HomeView plays the rest
}

onMounted(async () => {
  await nextTick();
  // a hash (/projects#flow) scrolls there; otherwise keyboard and
  // screen-reader users land on the heading
  const target = route.hash && el.value.querySelector(route.hash);
  if (target) target.scrollIntoView();
  const h = el.value.querySelector('h1');
  if (!h) return;
  h.id ||= 'page-title';
  el.value.setAttribute('aria-labelledby', h.id);
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
});
</script>

<style scoped>
.reading {
  position: relative;
  z-index: 5; /* over the phone and its corner line while it arrives */
  min-height: 100vh;
  background: var(--panel-paper);
  color: var(--panel-ink);
}

.reading__bar {
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px clamp(20px, 5vw, 56px);
}

.reading__back {
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  font: 600 13px/1 var(--font-sans);
  color: var(--navy);
  transition: transform 160ms var(--ease-out);
}

.reading__back:active {
  transform: scale(0.97);
}

.reading__name {
  margin-left: auto;
  font: 650 15px/1 var(--font-sans);
  letter-spacing: -0.01em;
  color: var(--navy);
}

.reading__page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px clamp(20px, 5vw, 56px) 96px;
}

.reading__page :deep(h1:focus) {
  outline: none;
}
</style>
