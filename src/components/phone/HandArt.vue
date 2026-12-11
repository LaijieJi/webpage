<template>
  <!-- His right hand holding the phone, the arm leaving at the bottom right:
       an illustration cut out of its background (the arm drawn on past the
       picture's foot), set behind the phone so the frame passes over the
       fingertips. "front" is the top of the thumb alone, which lies over the
       frame's right edge. Decorative. -->
  <img class="hand" :class="`hand--${part}`" :src="part === 'front' ? thumb : hand" alt="" aria-hidden="true" decoding="async" width="2464" height="4312" />
</template>

<script setup>
import hand from '../../assets/media/hand.webp';
import thumb from '../../assets/media/hand-thumb.webp';

defineProps({ part: { type: String, default: 'back' } });
</script>

<style scoped>
/* placed so the phone in the picture lands on the phone element */
.hand {
  position: absolute;
  left: -15.241%;
  top: 0;
  width: 329.412%;
  height: 264.54%;
  max-width: none;
  pointer-events: none;
  user-select: none;
  z-index: 0;
}

.hand--front {
  z-index: 2;
}
</style>
