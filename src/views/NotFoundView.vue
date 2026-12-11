<template>
  <NotFound
    title="There's nothing at this address."
    lede="The link may be wrong, or the page may have moved."
    :links="[{ to: '/blog', label: 'The journal' }, { to: '/photography', label: 'Photographs' }]"
  />
</template>

<script setup>
import { useHead } from '@unhead/vue';
import NotFound from '../components/NotFound.vue';

// Also prerendered as 404.html, served for every unknown URL: keep it out of
// search results.
useHead({ title: 'Lost - Laijie Ji', meta: [{ name: 'robots', content: 'noindex' }] });
</script>
