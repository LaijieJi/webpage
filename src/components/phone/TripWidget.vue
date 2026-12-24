<template>
  <!-- His latest trip, as a photo widget: tapping it opens Trips at that trip. -->
  <router-link v-slot="{ href, navigate }" :to="{ path: '/', query: { app: 'trips', item: trip.slug } }" custom>
    <a class="trip" :href="href" :aria-label="`Last trip: ${trip.frontmatter.title}`" @click="navigate">
      <picture class="trip__photo" aria-hidden="true">
        <source v-if="media.webp" type="image/webp" :srcset="media.webp" sizes="180px" />
        <img :src="media.image" :style="{ background: `url(${media.blur}) center / cover` }" alt="" loading="lazy" decoding="async" />
      </picture>
      <span class="trip__text" aria-hidden="true">
        <span class="trip__label">Last trip</span>
        <span class="trip__place">{{ place }}</span>
        <span class="trip__date">{{ dateShort(trip.frontmatter.date) }}</span>
      </span>
    </a>
  </router-link>
</template>

<script setup>
import entries from '../../data/photography.js';
import { mediaFor } from '../../data/photoMedia.js';
import { dateShort } from '../../data/dates.js';

const trip = entries[0]; // newest first
const media = mediaFor(trip.slug);
const place = (media.place || trip.frontmatter.title).split(' | ')[0];
</script>

<style scoped>
.trip {
  position: relative;
  display: flex;
  align-items: flex-end;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 5.6cqw;
  color: #fff;
  font-family: var(--ios);
  box-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.3), 0 4px 18px rgb(0 0 0 / 0.12);
  -webkit-tap-highlight-color: transparent;
}

.trip__photo,
.trip__photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* the words sit on a shade at the foot of the photo */
.trip::after {
  content: '';
  position: absolute;
  inset: 40% 0 0;
  background: linear-gradient(transparent, rgb(20 24 49 / 0.7));
}

.trip__text {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.6cqw;
  padding: 0 4.4cqw 4cqw;
}

.trip__label {
  font: 600 2.9cqw/1 var(--ios);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.85;
}

.trip__place {
  font: 600 4.2cqw/1.1 var(--ios);
}

.trip__date {
  font: 400 3.3cqw/1.2 var(--ios);
  opacity: 0.85;
}

/* pressed: darkens at once, as the app icons do */
.trip {
  transition: filter 0.25s;
}

@media (hover: hover) and (pointer: fine) {
  .trip:hover {
    filter: brightness(1.08);
  }
}

.trip:active {
  filter: brightness(0.75);
  transition: none;
}

.trip:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
</style>
