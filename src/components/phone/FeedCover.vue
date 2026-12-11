<template>
  <!-- A cover drawn from the item's own facts, for things with no picture. Decorative: the card says it all in words. -->
  <div class="cover" :class="`cover--${art.kind}`" aria-hidden="true">
    <PlaceArt v-if="art.kind === 'place'" :year="art.year" />

    <template v-else-if="art.kind === 'odometer'">
      <span class="odo__label">ODO</span>
      <span class="odo__digits"><span v-for="(d, i) in art.reading" :key="i" :class="d === ',' ? 'odo__sep' : 'odo__digit'">{{ d }}</span></span>
      <span class="odo__unit">{{ art.unit }}</span>
      <span class="odo__specs">{{ art.specs }}</span>
    </template>

    <template v-else-if="art.kind === 'window'">
      <span class="win__bar"><i /><i /><i /><span>github.com/{{ art.repo }}</span></span>
      <span class="win__body">
        <span class="win__name">{{ art.repo.split('/')[1] }}</span>
        <span class="win__stack"><span v-for="s in art.stack" :key="s">{{ s }}</span></span>
      </span>
    </template>
  </div>
</template>

<script setup>
import PlaceArt from './PlaceArt.vue';

defineProps({ art: { type: Object, required: true } });
</script>

<style scoped>
.cover {
  display: block;
}

/* the MX-5's odometer, on Soul Red */
.cover--odometer {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 10px;
  aspect-ratio: 4 / 3;
  border-radius: 14px;
  background: radial-gradient(120% 90% at 50% 0%, #c0262b, var(--garage) 55%, #6e0e11);
  color: #fff4ee;
  box-shadow: 0 14px 30px rgb(110 14 17 / 0.35);
}

.odo__label {
  font: 600 10px/1 var(--font-sans);
  letter-spacing: 0.24em;
  opacity: 0.75;
}

.odo__digits {
  display: flex;
  gap: 3px;
}

.odo__digit {
  display: grid;
  place-items: center;
  width: 26px;
  height: 36px;
  border-radius: 4px;
  background: #160607;
  font: 600 22px/1 var(--font-sans);
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 -10px 12px rgb(255 255 255 / 0.05);
}

.odo__sep {
  align-self: flex-end;
  font: 600 22px/1 var(--font-sans);
}

.odo__unit {
  font: 600 12px/1 var(--font-sans);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.odo__specs {
  max-width: 86%;
  font: 500 11px/1.4 var(--font-sans);
  text-align: center;
  opacity: 0.8;
}

/* a project: its repository, as a window */
.cover--window {
  container-type: inline-size; /* the name sizes to the window */
  overflow: hidden;
  border: 1px solid #39425a;
  border-radius: 12px;
  background: var(--night);
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.4);
}

.win__bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 12px;
  background: #222a3c;
  font: 500 10.5px/1 var(--font-sans);
  color: #a9b3c7;
}

.win__bar i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4a5470;
}

.win__bar span {
  margin-left: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.win__body {
  display: grid;
  gap: 14px;
  padding: 26px 16px 22px;
}

.win__name {
  font: 650 min(34px, 10.5cqi)/1.05 var(--font-sans);
  overflow-wrap: anywhere;
  letter-spacing: -0.03em;
  color: var(--foam);
}

.win__name::before {
  content: '~/';
  color: var(--sky);
}

.win__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.win__stack span {
  padding: 5px 9px;
  border: 1px solid rgb(207 224 236 / 0.45);
  border-radius: 999px;
  font: 500 11px/1 var(--font-sans);
  color: var(--sky);
}

/* a place: the whole screen */
.cover--place {
  position: absolute;
  inset: 0;
}
</style>
