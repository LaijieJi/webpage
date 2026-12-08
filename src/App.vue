<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <!-- the house is always there; every page opens over it -->
  <HouseStage />
  <main id="main-content" class="app-main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <PanelFrame v-if="route.path !== '/'" :key="route.path" :wide="Boolean(route.meta.wide)">
        <component :is="Component" />
      </PanelFrame>
      <component :is="Component" v-else />
    </RouterView>
  </main>
</template>

<script setup>
import { RouterView, useRoute } from 'vue-router';
import { useHead } from '@unhead/vue';
import HouseStage from './components/house/HouseStage.vue';
import PanelFrame from './components/PanelFrame.vue';

const route = useRoute();

// Site-wide defaults; each view layers its own tags (image included) on top
// via useSeo().
useHead({
  title: 'Laijie Ji - Full-Stack Developer',
  meta: [
    { property: 'og:site_name', content: 'Laijie Ji' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ]
});
</script>

<style>
/* main sits over the house but lets clicks through, except where a panel or
   card catches them */
.app-main {
  position: relative;
  z-index: 1;
  pointer-events: none;
}

.app-main:focus {
  outline: none;
}
</style>
