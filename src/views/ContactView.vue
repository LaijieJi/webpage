<template>
  <!-- What the phone in the entrance opens. It keeps Valencia's hours. -->
  <div class="contact">
    <header class="page-head">
      <p class="page-label">The phone</p>
      <h1 class="page-title">{{ line.title }}</h1>
      <p class="page-lede">{{ line.lede }}</p>
    </header>

    <a class="contact__mail" href="mailto:contact@laijie.dev">contact@laijie.dev</a>

    <p class="page-label contact__or">Or find me on</p>
    <ul class="contact__links">
      <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">GitHub</a></li>
      <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">LinkedIn</a></li>
      <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">Instagram</a></li>
    </ul>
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
  font: 400 clamp(22px, 4vw, 30px) / 1.2 var(--font-serif);
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.contact__mail:hover {
  text-decoration-color: currentColor;
}

.contact__or {
  margin-top: 36px;
}

.contact__links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 28px;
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

.contact__links a:hover {
  text-decoration-color: currentColor;
}
</style>
