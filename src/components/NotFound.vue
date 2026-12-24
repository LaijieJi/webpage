<template>
  <!-- Every "not here" on the site, one way: what's missing, then where to look. -->
  <section class="nf">
    <p class="page-label">Not found</p>
    <h1 class="page-title">{{ title }}</h1>
    <p class="page-lede">{{ lede }}</p>
    <ul class="nf__links">
      <li v-for="l in links" :key="l.label"><router-link class="link" :to="l.to">{{ l.label }}</router-link></li>
    </ul>
  </section>
</template>

<script setup>
defineProps({ title: String, lede: String, links: { type: Array, default: () => [] } });
</script>

<style scoped>
.nf__links {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
  margin: 28px 0 0;
  padding: 0;
  font: 400 15px/1 var(--font-sans);
}

.nf__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
</style>
