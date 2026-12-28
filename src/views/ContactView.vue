<template>
  <!-- How to reach me. The line keeps Valencia's hours. -->
  <div class="contact">
    <header class="page-head">
      <p class="page-label">Contact</p>
      <h1 class="page-title">{{ line.title }}</h1>
      <p class="page-lede">{{ line.lede }}</p>
    </header>

    <!-- the phone's contact card, put down: his avatar and email, then the other ways -->
    <div class="contact__card">
      <img class="contact__avatar" :src="avatar" alt="" width="88" height="88" />
      <a class="contact__mail" href="mailto:contact@laijie.dev">contact@laijie.dev</a>
    </div>
    <p class="contact__what">About a book, something I built, a trip, or nothing in particular: all of it is welcome.</p>
    <p class="page-label contact__or">Or find me on</p>
    <ul class="contact__links">
      <li><a class="pill" href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">GitHub</a></li>
      <li><a class="pill" href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">LinkedIn</a></li>
      <li><a class="pill" href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">Instagram</a></li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { phoneLine } from '../data/phone.js';
import avatar from '../assets/media/avatar.webp';
import { useSeo } from '../composables/useSeo.js';

useSeo({
  title: 'Contact - Laijie Ji',
  description: 'How to reach me: email, GitHub, LinkedIn or Instagram.',
  path: '/contact'
});

// prerendered as daytime; the visitor's own moment applies once mounted
const line = ref(phoneLine(new Date('2026-01-01T12:00:00Z')));
onMounted(() => { line.value = phoneLine(new Date()); });
</script>

<style scoped>
.contact__card {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px 24px;
}

.contact__avatar {
  flex: none;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--line), 0 4px 14px rgb(var(--shadow) / 0.12);
}

.contact__mail {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  font: 400 clamp(28px, 5vw, 44px) / 1.2 var(--font-serif);
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--line-link);
  text-decoration-thickness: 2px;
  text-underline-offset: 8px;
  overflow-wrap: anywhere;
}

@media (hover: hover) and (pointer: fine) {
  .contact__mail:hover {
    text-decoration-color: currentColor;
  }
}

.contact__what {
  max-width: 34em;
  margin: 20px 0 0;
  font: 400 18px/1.6 var(--font-serif);
  color: var(--muted);
}

.contact__or {
  margin: var(--space-section) 0 14px;
}

.contact__links {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
}
</style>
