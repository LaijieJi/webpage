<template>
  <!-- His right hand holding the phone, the arm leaving at the bottom right:
       an illustration cut out of its background (the arm drawn on past the
       picture's foot), set behind the phone so the frame passes over the
       fingertips. Decorative. -->
  <img class="hand" :src="hand" alt="" aria-hidden="true" decoding="async" width="1232" height="2156" />
</template>

<script setup>
import hand from '../../assets/media/hand.webp';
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
</style>
