<template>
  <!-- How every entry ends, a review, a note or a trip: an invitation to
       write, then the entries either side of it. -->
  <footer class="entry-end">
    <p class="entry-end__reply">{{ ask }} <a class="link" :href="`mailto:contact@laijie.dev?subject=${encodeURIComponent(`Re: ${title}`)}`">contact@laijie.dev</a></p>
    <nav v-if="sides.length" class="entry-end__sides" :aria-label="label">
      <router-link v-for="side in sides" :key="side.dir" class="side" :to="side.to">
        <span class="meta-label">{{ side.dir }}</span>
        <span class="side__title item-title item-title--small">{{ side.title }}</span>
      </router-link>
    </nav>
  </footer>
</template>

<script setup>
// sides: [{ dir: 'earlier' | 'later', to, title }]
defineProps({
  ask: { type: String, required: true },
  title: { type: String, required: true },
  sides: { type: Array, default: () => [] },
  label: { type: String, default: 'Neighbouring entries' }
});
</script>

<style scoped>
.entry-end__reply {
  margin: var(--space-section) 0 0;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  font: italic 400 18px/1.5 var(--font-serif);
  color: var(--muted);
}

.entry-end__reply a {
  font-style: normal;
}

.entry-end__sides {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  margin-top: var(--space-block);
}

.side {
  display: grid;
  gap: 6px;
  max-width: 45%;
}

.side:last-child:not(:first-child) {
  text-align: right;
}

.side__title {
  transition: color var(--transition);
}

@media (hover: hover) and (pointer: fine) {
  .side:hover .side__title {
    color: var(--accent);
  }
}

@media (max-width: 560px) {
  .entry-end__sides {
    flex-direction: column;
  }

  .side {
    max-width: none;
  }

  .side:last-child:not(:first-child) {
    text-align: left;
  }
}
</style>
