<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <main id="main-content" class="app-main" tabindex="-1">
    <!-- the phone stays up while a page arrives over it, or while you pick it up again -->
    <HomeView v-if="route.path === '/' || stage.mode !== 'idle'" />
    <RouterView v-slot="{ Component }">
      <ReadingLayout v-if="route.path !== '/'" :key="route.path">
        <component :is="Component" />
      </ReadingLayout>
    </RouterView>
  </main>
</template>

<script setup>
import { RouterView, useRoute } from 'vue-router';
import { useHead } from '@unhead/vue';
import ReadingLayout from './components/ReadingLayout.vue';
import HomeView from './views/HomeView.vue';
import { stage } from './phone/timeline.js';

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
.app-main:focus {
  outline: none;
}
</style>
