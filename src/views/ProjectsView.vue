<template>
  <div class="projects">
    <header class="projects__head page-head">
      <h1 class="page-title">Projects</h1>
      <p class="page-lede">Things I've built, mostly to learn something.</p>
    </header>
    <section class="projects__list">
      <article v-for="project in projects" :key="project.name" class="proj">
        <div class="proj__head">
          <h2 class="proj__name">{{ project.name }}</h2>
          <span class="proj__dates">{{ project.dates }}</span>
        </div>
        <div class="proj__tech">{{ project.tech }}</div>
        <p class="proj__summary">{{ project.summary }}</p>
        <p v-if="project.learned" class="proj__learned"><b>What I learned</b> {{ project.learned }}</p>
        <a
          v-if="project.href"
          class="proj__link"
          :href="project.href"
          target="_blank"
          rel="noreferrer"
        >{{ project.label }} →</a>
        <span v-else-if="project.wip" class="proj__wip">in progress -</span>
      </article>
      <div class="proj__rule"></div>
    </section>
  </div>
</template>

<script setup>
import projects from '../data/projects.json';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Projects - Laijie Ji',
  description: "Things I've built, mostly to learn something.",
  path: '/projects'
});
</script>

<style scoped>
.projects {
  --muted: var(--panel-faint);
  --faint: var(--panel-faint);
  --accent: #3f6a3a;
  --accent2: #2f5d78;
  --line: rgb(42 35 48 / 0.15);
}

.projects__head {
  max-width: 880px;
  margin-inline: auto;
}

.projects__list {
  max-width: 880px;
  margin: 0 auto;
}

/* The top rule is a background so it can be drawn across as the card arrives. */
.proj {
  background: linear-gradient(var(--line), var(--line)) top left / 100% 1px no-repeat;
  padding: 32px 0;
  display: grid;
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
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: 28px;
  line-height: 1.1;
  margin: 0;
}

.proj__dates {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
}

.proj__tech {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent2);
}

.proj__summary {
  font-family: var(--font-serif);
  font-size: 18px;
  line-height: 1.6;
  color: var(--muted);
  margin: 0;
  max-width: 64ch;
}

.proj__link {
  justify-self: start;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent);
  border-bottom: 1px solid var(--accent);
  padding-bottom: 2px;
}

.proj__link:hover,
.proj__link:focus-visible {
  color: var(--accent2);
  border-color: var(--accent2);
}

.proj__wip {
  font-family: var(--font-mono);
  font-size: 12.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
}

.proj__rule {
  border-top: 1px solid var(--line);
}


.proj__learned {
  font: 400 16px/1.6 var(--font-serif);
  max-width: 64ch;
  padding-left: 14px;
  border-left: 2px solid var(--gold);
}

.proj__learned b {
  display: block;
  font: 400 12px/1 'Silkscreen', var(--font-mono);
  color: var(--panel-faint);
  margin-bottom: 6px;
}
</style>
