<template>
  <!-- Books' profile: every book read, as spines; the better rated, the taller. -->
  <div class="mini-shelf">
    <p class="mini-shelf__count"><b>{{ shelfCount }}</b> books read</p>
    <div class="mini-shelf__row" :class="{ 'mini-shelf__row--rise': rising }" aria-hidden="true">
      <span v-for="(b, i) in books" :key="i" class="mini-shelf__spine" :class="{ 'mini-shelf__spine--review': b.slug }" :style="{ height: `${spineHeight(b.rating) / 2.2}px`, '--i': i }"></span>
    </div>
    <a class="mini-shelf__link pill" href="/books" @click="$emit('open', $event)">All books →</a>
  </div>
</template>

<script>
let risen = false; // the books rise once a visit, then they just stand there
</script>

<script setup>
import { shelf, shelfCount } from '../../data/shelf.js';
import { spineHeight } from '../../data/spine.js';

defineEmits(['open']);
const props = defineProps({ rise: { type: Boolean, default: false } }); // the feed opens on the shelf, not on a review
const rising = props.rise && !risen;
if (rising) risen = true;
// oldest on the left, as on the shelf itself
const books = shelf.toReversed().flatMap((y) => y.books.toReversed());
</script>

<style scoped>
.mini-shelf {
  display: grid;
  gap: 4.6cqw;
}

.mini-shelf__count {
  margin: 0;
  font: 400 max(13px, 3.85cqw)/1.3 var(--font-sans);
}

.mini-shelf__count b {
  display: block;
  font: 650 14.4cqw/1 var(--font-sans);
  letter-spacing: -0.03em;
}

.mini-shelf__row {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding-bottom: 6px;
  border-bottom: 4px solid var(--on-night-muted);
}

.mini-shelf__spine {
  flex: 1;
  min-width: 3px;
  border-radius: 1px 1px 0 0;
  background: #c7b79a;
}

/* up from behind the plank, one after another, as the app finishes opening */
.mini-shelf__row--rise {
  overflow: hidden;
}

.mini-shelf__row--rise .mini-shelf__spine {
  animation: rise 420ms var(--ease-out) calc(160ms + var(--i) * 10ms) backwards;
}

@keyframes rise {
  from { transform: translateY(calc(100% + 6px)); }
}

.mini-shelf__spine--review {
  background: linear-gradient(180deg, var(--gold) 0 12%, #e6d9bd 12%);
}

.mini-shelf__link {
  justify-self: start;
}
</style>
