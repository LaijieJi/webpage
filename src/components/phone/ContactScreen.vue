<template>
  <!-- How to reach him, on one screen. The line keeps Valencia's hours. -->
  <div class="contact-screen">
    <router-link v-slot="{ href, navigate }" to="/" custom><a class="contact-screen__back" :href="href" @click="navigate">‹ Home</a></router-link>
    <h2 class="contact-screen__title">{{ line.title }}</h2>
    <p class="contact-screen__lede">{{ line.lede }}</p>
    <a class="contact-screen__mail" href="mailto:contact@laijie.dev">contact@laijie.dev</a>
    <ul class="contact-screen__links">
      <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">GitHub</a></li>
      <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">LinkedIn</a></li>
      <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">Instagram</a></li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { phoneLine } from '../../data/phone.js';

const line = ref(phoneLine(new Date('2026-01-01T12:00:00Z')));
onMounted(() => { line.value = phoneLine(new Date()); });
</script>

<style scoped>
.contact-screen {
  height: 100%;
  padding: 18px 8% 0;
  background: #e9e2cf;
  color: var(--ink);
  display: flex;
  flex-direction: column;
}

.contact-screen__back {
  align-self: flex-start;
  padding: 8px 0;
  font: 500 13px/1 var(--font-sans);
  color: var(--navy);
}

.contact-screen__title {
  margin: 30% 0 8px;
  font: 650 30px/1.05 var(--font-sans);
  letter-spacing: -0.02em;
}

.contact-screen__lede {
  margin: 0 0 28px;
  font: italic 400 16px/1.45 var(--font-serif);
  color: var(--muted);
}

.contact-screen__mail {
  align-self: flex-start;
  padding: 12px 16px;
  border-radius: 999px;
  background: var(--navy);
  color: var(--foam);
  font: 600 15px/1 var(--font-sans);
}

.contact-screen__links {
  list-style: none;
  margin: 22px 0 0;
  padding: 0;
  display: flex;
  gap: 18px;
}

.contact-screen__links a {
  display: inline-block;
  padding: 10px 0;
  font: 500 14px/1 var(--font-sans);
  color: var(--navy);
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
