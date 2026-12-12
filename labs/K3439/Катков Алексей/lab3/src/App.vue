<script setup>
import { nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SiteNav from './components/SiteNav.vue'
import { loginLocation } from './router.js'
import { session } from './session.js'

const main = ref()
const router = useRouter()
const route = useRoute()

watch(() => route.path, async () => {
  await nextTick()
  if (!route.hash) main.value?.focus({ preventScroll: true })
})

watch(session, (value, previous) => {
  if (previous && !value && route.meta.requiresAuth) router.replace(loginLocation(route))
})
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="main?.focus()">Перейти к содержимому</a>
  <SiteNav />
  <main id="main-content" ref="main" class="container page-space" tabindex="-1">
    <RouterView v-slot="{ Component, route: current }">
      <component :is="Component" :key="current.name" />
    </RouterView>
  </main>
  <footer class="site-footer small">
    <div class="container">
      Катков Алексей, K3439, ЛР3.
      <a href="https://www.themealdb.com/" target="_blank" rel="noopener noreferrer">Фото и видео: TheMealDB</a>
    </div>
  </footer>
</template>
