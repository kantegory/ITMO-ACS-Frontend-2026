<script setup>
import { nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './components/AppHeader.vue'

const route = useRoute()
watch(() => route.path, async () => {
  await nextTick()
  document.getElementById('main')?.focus({ preventScroll: true })
})
</script>

<template>
  <AppHeader />
  <main id="main" tabindex="-1" class="container mt-4">
    <RouterView :key="route.path" />
  </main>
  <footer class="container py-4 text-muted">CarpetShop — учебный проект</footer>
</template>
