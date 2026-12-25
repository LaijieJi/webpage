<template>
  <picture class="rimg" :class="{ 'rimg--fill': fill }">
    <source v-if="webp" :srcset="webp" :sizes="sizes || undefined" type="image/webp" />
    <img
      :src="src"
      :alt="alt"
      :loading="eager || priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      :data-hero="priority ? '' : undefined"
      decoding="async"
      :style="imgStyle"
    />
  </picture>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  src: { type: String, required: true }, // JPEG fallback
  webp: { type: String, default: '' }, // WebP srcset
  sizes: { type: String, default: '' },
  alt: { type: String, default: '' },
  blur: { type: String, default: '' }, // a tiny preview, shown until it has loaded
  ratio: { type: String, default: '' }, // e.g. "1 / 1"
  cover: { type: Boolean, default: false },
  fill: { type: Boolean, default: false },
  eager: { type: Boolean, default: false },
  priority: { type: Boolean, default: false } // the page's main image: fetch it first
});

const imgStyle = computed(() => {
  const style = {};
  if (props.ratio) style.aspectRatio = props.ratio;
  if (props.blur) style.background = `url(${props.blur}) center / cover`;
  if (props.cover || props.fill) style.objectFit = 'cover';
  return style;
});
</script>

<style scoped>
.rimg,
.rimg img {
  display: block;
  width: 100%;
}

.rimg--fill,
.rimg--fill img {
  height: 100%;
}
</style>
