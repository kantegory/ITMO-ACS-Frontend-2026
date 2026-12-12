<script setup>
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
</script>

<template>
  <a
    class="visually-hidden-focusable skip-link"
    href="#main-content"
  >
    Перейти к основному содержимому
  </a>

  <AppHeader />

  <main id="main-content" tabindex="-1">
    <RouterView />
  </main>

  <AppFooter />
</template>
