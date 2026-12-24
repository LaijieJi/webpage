<template>
  <!-- Valencia's weather, as the iPhone's small widget shows it. Until it
       arrives it reads "--"; if it can't come, it gives Valencia's time instead. -->
  <section class="weather" :class="`weather--${sky}`" aria-label="Weather in Valencia">
    <p class="weather__city">
      Valencia
    </p>
    <p class="weather__temp">{{ failed ? time : w ? `${w.temp}°` : '--' }}</p>
    <div class="weather__foot">
      <svg v-if="w" class="weather__icon" viewBox="0 0 24 24" aria-hidden="true">
        <g v-if="look.icon === 'sun'"><circle cx="12" cy="12" r="4.6" /><path class="ray" d="M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></g>
        <path v-else-if="look.icon === 'moon'" d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" />
        <g v-else-if="look.icon === 'sun-cloud' || look.icon === 'moon-cloud'">
          <circle v-if="look.icon === 'sun-cloud'" class="sun" cx="9" cy="8.5" r="4" />
          <path v-else class="sun" d="M11 3a5.5 5.5 0 1 0 4 9.3A4.6 4.6 0 0 1 11 3z" />
          <path d="M7.5 20h10a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.1A3.1 3.1 0 0 0 7.5 20z" />
        </g>
        <g v-else-if="look.icon === 'rain' || look.icon === 'snow' || look.icon === 'storm'">
          <path d="M6.5 15.5h11a3.8 3.8 0 0 0 .4-7.6 5.3 5.3 0 0 0-10.2 1.2 3.2 3.2 0 0 0-1.2 6.4z" />
          <path v-if="look.icon === 'rain'" class="ray" d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5" />
          <path v-else-if="look.icon === 'storm'" d="m12.5 16.5-2.5 3.6h2.4l-1.2 3.4 4-4.6h-2.5l1.4-2.4z" />
          <g v-else><circle cx="8.5" cy="19.5" r="1.1" /><circle cx="12.5" cy="21" r="1.1" /><circle cx="16.5" cy="19.5" r="1.1" /></g>
        </g>
        <path v-else-if="look.icon === 'fog'" class="ray" d="M4 9h16M6 13h12M4 17h16" />
        <path v-else d="M6.5 18.5h11a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.3 3.4 3.4 0 0 0-.8 6.7z" />
      </svg>
      <p v-if="w" class="weather__sky">{{ look.label }}</p>
      <p v-if="w" class="weather__range">H:{{ w.high }}° L:{{ w.low }}°</p>
      <p v-else-if="failed" class="weather__sky">Local time</p>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { valenciaWeather, describe } from '../../phone/weather.js';

const w = ref(null);
const failed = ref(false);
const time = ref('');
const look = computed(() => (w.value ? describe(w.value.code, w.value.day) : { label: '', icon: '' }));
// the background: blue by day, deep blue at night, grey under cloud
const sky = computed(() => {
  if (!w.value) return 'day';
  if (!w.value.day) return 'night';
  return ['cloud', 'fog', 'rain', 'snow', 'storm'].includes(look.value.icon) ? 'grey' : 'day';
});

onMounted(async () => {
  w.value = await valenciaWeather();
  if (!w.value) {
    time.value = new Date().toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Madrid' });
    failed.value = true;
  }
});
</script>

<style scoped>
.weather {
  display: flex;
  flex-direction: column;
  aspect-ratio: 1;
  padding: 4cqw 4.4cqw;
  border-radius: 5.6cqw;
  color: #fff;
  font-family: var(--ios);
  box-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.3), 0 4px 18px rgb(0 0 0 / 0.12);
  /* the same glass as Reading next, tinted by the sky */
  backdrop-filter: blur(24px) saturate(1.6);
  -webkit-backdrop-filter: blur(24px) saturate(1.6);
}

.weather--day { background: linear-gradient(rgb(36 92 168 / 0.66), rgb(70 130 200 / 0.56)); }
.weather--grey { background: linear-gradient(rgb(70 88 110 / 0.66), rgb(110 128 150 / 0.56)); }
.weather--night { background: linear-gradient(rgb(16 26 46 / 0.52), rgb(30 44 84 / 0.46)); }

.weather p { margin: 0; }

.weather__city {
  display: flex;
  align-items: center;
  gap: 1cqw;
  font: 600 3.6cqw/1.2 var(--ios);
}

.weather__temp {
  font: 300 11cqw/1 var(--ios);
  letter-spacing: -0.02em;
}

.weather__foot {
  margin-top: auto;
}

.weather__icon {
  display: block;
  width: 5cqw;
  height: 5cqw;
  margin-bottom: 1cqw;
  fill: #fff;
}

.weather__icon .sun { fill: #ffd25a; }
.weather__icon g:first-child circle { fill: #ffd25a; }
.weather__icon .ray {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.weather__icon g:first-child .ray { stroke: #ffd25a; }

.weather__sky,
.weather__range {
  font: 600 3.3cqw/1.25 var(--ios);
}
</style>
