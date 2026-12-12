<script setup>
import SiteBrand from './SiteBrand.vue';
import { catalogLink } from '../router.js';
</script>

<template>
  <header class="site-header">
    <div class="container site-shell header-inner">
      <SiteBrand />
      <nav class="main-nav" aria-label="Основная навигация">
        <RouterLink class="nav-catalog" :to="catalogLink">Рестораны</RouterLink>
      </nav>
    </div>
  </header>
</template>
