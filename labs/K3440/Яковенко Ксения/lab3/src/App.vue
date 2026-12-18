<script setup>
import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppShell from './components/AppShell.vue'
import { useRecipes } from './composables/useRecipes.js'
import { useAuth } from './composables/useAuth.js'
const { loading, loadError, load } = useRecipes()
const { user, restore } = useAuth()
const route = useRoute()
const router = useRouter()
async function initialize() {
  try {
    await restore()
    await load()
  } catch (error) {
    loadError.value = error.message
    loading.value = false
  }
}
onMounted(async () => {
  await router.isReady()
  await initialize()
})
watch(
  [user, () => route.fullPath],
  ([value]) => {
    if (!value && route.meta.auth)
      router.replace({ path: '/login', query: { next: route.fullPath } })
  },
  { immediate: true },
)
</script>
<template>
  <AppShell>
    <p v-if="loading" role="status">Загружаем рецепты…</p>
    <div v-else-if="loadError" role="alert">
      <h1>Не удалось загрузить сайт</h1>
      <p>{{ loadError }}</p>
      <button class="btn btn-dark" @click="initialize">Повторить</button>
    </div>
    <RouterView v-else :key="route.fullPath" />
  </AppShell>
</template>
