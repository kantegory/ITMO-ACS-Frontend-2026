<script setup>
import AppIcon from './AppIcon.vue';
import SiteBrand from './SiteBrand.vue';
import { catalogLink } from '../navigation.js';
</script>

<template>
  <footer class="site-footer">
    <div class="container site-shell footer-inner">
      <SiteBrand />
      <span class="footer-city"><AppIcon name="pin" /> Санкт-Петербург</span>
      <RouterLink :to="catalogLink">Все рестораны <AppIcon name="right" /></RouterLink>
    </div>
  </footer>
</template>
