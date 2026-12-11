<template>
  <section class="nf">
    <p class="page-label">Error 404</p>
    <h1 class="page-title">There's nothing at this address.</h1>
    <p class="page-lede nf__note">The link may be wrong, or the page may have moved.</p>
    <div class="nf__links">
      <router-link class="nf__link" to="/">← home</router-link>
      <router-link class="nf__link" to="/blog">the journal</router-link>
      <router-link class="nf__link nf__link--alt" to="/photography">photographs</router-link>
    </div>
  </section>
</template>

<script setup>
import { useHead } from '@unhead/vue';

// Also prerendered as 404.html, served for every unknown URL: keep it out of
// search results.
useHead({ title: 'Lost - Laijie Ji', meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<style scoped>
.nf {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 0;
  text-align: center;
}

.nf__note {
  margin: 16px auto 36px;
}

.nf__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 28px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.nf__link {
  color: var(--ink);
  border-bottom: 1px solid var(--line);
  padding-bottom: 2px;
}

.nf__link:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
}

@media (hover: hover) and (pointer: fine) {
  .nf__link:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
}

.nf__link--alt:focus-visible {
  border-color: var(--accent2);
  color: var(--accent2);
}

@media (hover: hover) and (pointer: fine) {
  .nf__link--alt:hover {
    border-color: var(--accent2);
    color: var(--accent2);
  }
}
</style>
