<template>
  <div class="projects">
    <header class="page-head">
      <p class="page-label">{{ projects.length }} projects</p>
      <h1 class="page-title">Builds</h1>
      <p class="page-lede">Things I've built, mostly to learn something.</p>
    </header>
    <section class="projects__list">
      <article v-for="project in projects" :id="slugOf(project.name)" :key="project.name" class="proj">
        <div class="proj__head">
          <h2 class="proj__name item-title">{{ project.name }}</h2>
        </div>
        <p class="meta-label">{{ project.dates }} | {{ project.tech }}</p>
        <p class="proj__summary">{{ project.summary }}</p>
        <div v-if="project.learned" class="proj__learned"><p class="page-label">What I learned</p><p>{{ project.learned }}</p></div>
        <a
          v-if="project.href"
          class="proj__link link"
          :href="project.href"
          target="_blank"
          rel="noreferrer"
        >{{ project.label }} →</a>
        <span v-else-if="project.wip" class="meta-label">In progress</span>
      </article>
    </section>
  </div>
</template>

<script setup>
import { slugOf } from '../phone/apps.js';
import projects from '../data/projects.json';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Builds - Laijie Ji',
  description: "Things I've built, mostly to learn something.",
  path: '/builds'
});
</script>

<style scoped>
/* two projects to a row where there is room; each under a thin rule */
.projects__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 56px;
}

.proj {
  border-top: 1px solid var(--line);
  padding: 28px 0 36px;
  display: grid;
  align-content: start;
  gap: 12px;
}

.proj__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  flex-wrap: wrap;
}

.proj__name {
  margin: 0;
}

.proj__summary {
  font: 400 17px/1.6 var(--font-serif);
  color: var(--muted);
  margin: 0;
}

.proj__learned {
  font: 400 15px/1.6 var(--font-serif);
  padding-left: 14px;
  border-left: 2px solid var(--line-strong);
}

.proj__learned p {
  margin: 0;
}

.proj__learned .page-label {
  margin-bottom: 6px;
}

.proj__link {
  justify-self: start;
  font: 400 14px/1 var(--font-sans);
  padding: 6px 0;
}

@media (max-width: 900px) {
  .projects__list {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
