<template>
  <!-- Every page opens over the house, in one of these. Its text is in the
       prerendered HTML; the house loads behind it. -->
  <div class="panel-wrap" @click.self="closePanel">
    <article ref="el" class="panel" :class="{ 'panel--wide': wide }" data-panel>
      <button class="panel__close" type="button" @click="closePanel">
        <span aria-hidden="true">✕</span> Close <kbd>Esc</kbd>
      </button>
      <slot />
    </article>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { usePanel } from '../composables/usePanel.js';

defineProps({ wide: { type: Boolean, default: false } });

const el = ref(null);
const route = useRoute();
const { closePanel } = usePanel();

onMounted(async () => {
  await nextTick();
  // a hash (/me#places) scrolls the panel there; otherwise keyboard and
  // screen-reader users land on the heading
  const target = route.hash && el.value.querySelector(route.hash);
  if (target) target.scrollIntoView();
  const h = el.value.querySelector('h1');
  if (!h) return;
  h.id ||= 'panel-title';
  el.value.setAttribute('aria-labelledby', h.id);
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true }); // the panel opens at its top, or at the hash
});
</script>

<style scoped>
.panel-wrap {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: clamp(12px, 4vh, 48px) 16px;
  pointer-events: auto;
}

.panel {
  position: relative;
  width: min(720px, 100%);
  max-height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--panel-paper);
  color: var(--panel-ink);
  border: 2px solid var(--gold);
  box-shadow: 0 0 0 4px var(--frame), 0 24px 60px rgb(0 0 0 / 0.5);
  padding: 56px clamp(20px, 5vw, 56px) 48px;
  scrollbar-width: thin;
}

.panel :deep(h1:focus) {
  outline: none;
}

.panel--wide {
  width: min(1040px, 100%);
}

.panel__close {
  position: sticky;
  top: -40px;
  float: right;
  margin: -40px -24px 0 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  font: 500 13px/1 var(--font-mono);
  color: var(--panel-ink);
  background: var(--panel-paper);
  border: 1px solid rgb(42 35 48 / 0.35);
  cursor: pointer;
  z-index: 2;
}

@media (hover: hover) and (pointer: fine) {
  .panel__close:hover {
    border-color: var(--panel-ink);
  }
}

.panel__close kbd {
  font: inherit;
  font-size: 11px;
  padding: 2px 5px;
  border: 1px solid rgb(42 35 48 / 0.35);
}

@media (max-width: 640px) {
  .panel-wrap {
    padding: 0;
  }

  .panel {
    height: 100%;
    border: 0;
    box-shadow: none;
    padding-top: 64px;
  }

  .panel__close {
    margin: -52px -8px 0 0;
  }

  .panel__close kbd {
    display: none;
  }
}
</style>
