<template>
  <!-- The short way round: every room and every section, as plain links.
       A <details>, so it opens without JavaScript too. -->
  <details ref="el" class="index" :open="open" @toggle="onToggle">
    <summary class="index__summary">Index <kbd>M</kbd></summary>
    <nav class="index__body" aria-label="Index">
      <section>
        <h2 class="index__h">Rooms</h2>
        <ul>
          <li v-for="r in rooms" :key="r.id">
            <button v-if="r.built" type="button" class="index__room" :aria-current="r.id === room ? 'true' : undefined" @click="$emit('room', r.id)">
              {{ r.name }}
            </button>
            <span v-else class="index__later">{{ r.name }} <em>being furnished</em></span>
          </li>
        </ul>
      </section>
      <section>
        <h2 class="index__h">Sections</h2>
        <ul>
          <li v-for="s in sections" :key="s.to"><router-link :to="s.to" @click="$emit('update:open', false)">{{ s.label }}</router-link></li>
        </ul>
      </section>
      <section>
        <h2 class="index__h">Contact</h2>
        <ul>
          <li><router-link to="/contact" @click="$emit('update:open', false)">the phone</router-link></li>
          <li><a href="mailto:contact@laijie.dev">email</a></li>
          <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">github</a></li>
          <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">linkedin</a></li>
          <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">instagram</a></li>
        </ul>
      </section>
    </nav>
  </details>
</template>

<script setup>
import { ref } from 'vue';
import { ROOMS } from '../../house/rooms.js';

defineProps({ open: Boolean, room: { type: String, default: 'entrance' } });
const emit = defineEmits(['update:open', 'room']);

const el = ref(null);
const order = ['entrance', 'living', 'study', 'kitchen', 'garage', 'bedroom'];
const rooms = order.map((id) => ROOMS[id]);
const sections = [
  { to: '/me', label: 'me' },
  { to: '/projects', label: 'projects' },
  { to: '/blog', label: 'journal' },
  { to: '/shelf', label: 'shelf' },
  { to: '/photography', label: 'photographs' }
];

const onToggle = () => emit('update:open', el.value.open);
</script>

<style scoped>
.index {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 3;
  max-width: calc(100vw - 32px);
  pointer-events: auto;
  color: var(--panel-ink);
}

.index__summary {
  list-style: none;
  margin-left: auto;
  width: fit-content;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 14px;
  font: 400 14px/1 'Silkscreen', var(--font-mono);
  color: var(--gold-light);
  background: var(--frame);
  border: 2px solid var(--gold);
  cursor: pointer;
}

.index__summary::-webkit-details-marker {
  display: none;
}

.index__summary kbd {
  font: 500 11px/1 var(--font-mono);
  padding: 2px 5px;
  border: 1px solid var(--gold);
}

.index__body {
  margin-top: 8px;
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: 20px 28px;
  padding: 18px 22px;
  background: var(--panel-paper);
  border: 2px solid var(--gold);
  box-shadow: 0 0 0 4px var(--frame);
}

.index__h {
  font: 400 12px/1 'Silkscreen', var(--font-mono);
  color: var(--panel-ink);
  margin-bottom: 10px;
}

.index ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.index li {
  min-height: 32px;
  display: flex;
  align-items: center;
}

.index a,
.index__room {
  font: 400 15px/1.3 var(--font-mono);
  color: var(--panel-ink);
  text-decoration: underline;
  text-decoration-color: rgb(42 35 48 / 0.35);
  text-underline-offset: 3px;
  background: none;
  border: 0;
  padding: 6px 0;
  cursor: pointer;
}

.index a:hover,
.index__room:hover,
.index__room[aria-current] {
  text-decoration-color: currentColor;
}

.index__room[aria-current]::before {
  content: '▸ ';
}

.index__later {
  font: 400 14px/1.3 var(--font-mono);
  color: var(--panel-faint);
}

.index__later em {
  font-style: normal;
  font-size: 12px;
}

@media (max-width: 640px) {
  .index__body {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
