<template>
  <!-- What the phone in the entrance opens. It keeps Valencia's hours. -->
  <div class="contact">
    <header class="page-head">
      <p class="page-label">the phone</p>
      <h1 class="page-title">{{ line.title }}</h1>
      <p class="page-lede">{{ line.lede }}</p>
    </header>

    <div class="panel-cols">
      <div class="panel-main">
        <a class="contact__mail" href="mailto:contact@laijie.dev">contact@laijie.dev</a>
      </div>
      <aside class="panel-side">
        <p class="page-label">Or find me on</p>
        <ul class="contact__links">
          <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">Instagram</a></li>
        </ul>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { phoneLine } from '../house/phone.js';
import { momentFrom } from '../house/time.js';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Contact - Laijie Ji',
  description: 'How to reach me: email, GitHub, LinkedIn or Instagram.',
  path: '/contact'
});

// prerendered as daytime; the visitor's own moment applies once mounted
const line = ref(phoneLine(new Date('2026-01-01T12:00:00Z')));
onMounted(() => { line.value = phoneLine(momentFrom(window.location.search)); });
</script>

<style scoped>
.contact__mail {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  font: 400 clamp(28px, 5vw, 44px) / 1.2 var(--font-serif);
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 2px;
  text-underline-offset: 8px;
  overflow-wrap: anywhere;
}

.contact__links {
  list-style: none;
  margin: 0;
  padding: 0;
}

.contact__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 400 15px/1 var(--font-mono);
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .contact__mail:hover,
  .contact__links a:hover {
    text-decoration-color: currentColor;
  }
}

@media (max-width: 900px) {
  .contact__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 28px;
  }
}
</style>
