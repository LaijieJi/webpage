<template>
  <!-- How to reach him, as an iPhone contact card: his monogram and name, a
       row of ways to reach him, his email. The line keeps Valencia's hours. -->
  <div ref="el" class="contact-screen" role="group" aria-label="Contact" tabindex="-1" @keydown.esc="router.push('/')">
    <header class="contact-screen__bar">
      <router-link v-slot="{ href, navigate }" to="/" custom>
        <a class="contact-screen__back" :href="href" @click="navigate"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>Home</a>
      </router-link>
      <h2 class="contact-screen__title">Contact</h2>
    </header>

    <div class="contact-card">
      <img class="contact-card__avatar" :src="avatar" alt="" width="256" height="256" />
      <h3 class="contact-card__name">Laijie Ji</h3>
      <p class="contact-card__line">{{ line.title }}. {{ line.lede }}</p>
    </div>

    <ul class="contact-actions">
      <li v-for="a in ACTIONS" :key="a.label">
        <a :href="a.href" v-bind="a.out ? { target: '_blank', rel: 'noreferrer' } : {}">
          <svg viewBox="0 0 24 24" aria-hidden="true" v-html="a.icon" />
          <span>{{ a.label }}</span>
        </a>
      </li>
    </ul>

    <ul class="contact-group">
      <li>
        <a href="mailto:contact@laijie.dev">
          <span class="contact-group__label">email</span>
          <span class="contact-group__value">contact@laijie.dev</span>
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter(); // Escape closes it, like the Home link
import { phoneLine } from '../../data/phone.js';
import { hasActed } from '../../phone/modality.js';
// his avatar: a penguin from behind, walking off towards the mountains
import avatar from '../../assets/media/avatar.svg';

const line = ref(phoneLine(new Date('2026-01-01T12:00:00Z')));
const el = ref(null);
onMounted(() => {
  line.value = phoneLine(new Date());
  if (hasActed()) el.value.focus({ preventScroll: true });
});

const ACTIONS = [
  { label: 'Mail', href: 'mailto:contact@laijie.dev', icon: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7.2l8.2 6 8.2-6"/>' },
  { label: 'GitHub', href: 'https://github.com/LaijieJi', out: true, icon: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/laijie-ji', out: true, icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.8 1-2.7 2.4-2.7s2.1.9 2.1 2.7V16"/>' },
  { label: 'Instagram', href: 'https://www.instagram.com/laijie.jpg/', out: true, icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7v.1"/>' }
];
</script>

<style scoped>
/* an iPhone's grouped screen, in the site's warm paper */
.contact-screen {
  height: 100%;
  padding: 0 4.5cqw;
  background: var(--foam);
  color: var(--ink);
  font-family: var(--ios);
  overflow-y: auto;
}

.contact-screen:focus {
  outline: none; /* a place to start from, not a control */
}

.contact-screen__bar {
  position: relative;
  display: flex;
  align-items: center;
  height: calc(var(--top) + 11cqw);
  padding-top: var(--top);
}

.contact-screen__back {
  display: flex;
  align-items: center;
  gap: 1cqw;
  min-height: 11cqw;
  padding: 0 2cqw 0 0;
  font: 400 4.3cqw/1 var(--ios);
  color: var(--navy); /* the app's one tint, as on an iPhone: the back, the actions and the email */
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s;
}

.contact-screen__back svg {
  width: 2.8cqw;
  height: 4.8cqw;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* the title in the middle of the bar, as in every app */
.contact-screen__title {
  position: absolute;
  left: 50%;
  bottom: 0;
  margin: 0;
  translate: -50% 0;
  font: 600 4.3cqw/11cqw var(--ios);
  letter-spacing: -0.01em;
  color: var(--ink);
}

.contact-card {
  display: grid;
  justify-items: center;
  margin: 6cqw 0 6cqw;
  text-align: center;
}

.contact-card__avatar {
  width: 25cqw;
  height: 25cqw;
  margin-bottom: 3.5cqw;
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--line), 0 2px 8px rgb(var(--shadow) / 0.12);
}

/* the content in the site's type, as in every app (a title in Schibsted, its
   line in Literata); the system font is for the bar and the controls */
.contact-card__name {
  margin: 0 0 2cqw;
  font: 650 8cqw/1.05 var(--font-sans);
  letter-spacing: -0.02em;
}

.contact-card__line {
  max-width: 84%;
  margin: 0;
  font: italic 400 max(13px, 4.3cqw)/1.45 var(--font-serif);
  color: var(--muted);
}

/* the row of ways to reach him: small white tiles, an icon over a word */
.contact-actions {
  list-style: none;
  margin: 0 0 5cqw;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2.2cqw;
}

.contact-actions a,
.contact-group a {
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.25s;
}

.contact-actions a {
  display: grid;
  justify-items: center;
  gap: 1.4cqw;
  padding: 3cqw 0 2.6cqw;
  border-radius: 3.2cqw;
  background: var(--surface);
  color: var(--navy);
  font: 400 max(11px, 2.9cqw)/1 var(--ios);
}

.contact-actions svg {
  width: 6cqw;
  height: 6cqw;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (hover: hover) and (pointer: fine) {
  .contact-actions a:hover,
  .contact-group a:hover {
    background-color: color-mix(in srgb, var(--surface), var(--ink) 4%);
  }
}

/* pressed: the row greys at once and lets go gently, as on an iPhone */
.contact-actions a:active,
.contact-group a:active,
.contact-screen__back:active {
  background-color: color-mix(in srgb, var(--surface), var(--ink) 9%);
  transition: none;
}

.contact-screen__back:active {
  background: none;
  opacity: 0.35;
}

.contact-group {
  list-style: none;
  margin: 0;
  padding: 0;
  border-radius: 3.2cqw;
  background: var(--surface);
  overflow: hidden;
}

.contact-group a {
  display: grid;
  gap: 1cqw;
  padding: 3cqw 4cqw;
}

.contact-group__label {
  font: 400 3.4cqw/1.2 var(--ios);
  color: var(--ink);
}

.contact-group__value {
  font: 400 4.2cqw/1.2 var(--ios);
  color: var(--navy);
}

.contact-screen a:focus-visible {
  outline: 2px solid var(--navy);
  outline-offset: 2px;
}
</style>
