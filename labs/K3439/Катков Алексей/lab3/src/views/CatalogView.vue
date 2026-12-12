<script setup>
import { reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import RecipeFilters from '../components/RecipeFilters.vue'
import RecipeList from '../components/RecipeList.vue'
import RequestState from '../components/RequestState.vue'
import { useResource } from '../composables/useResource.js'
import { session } from '../session.js'

const route = useRoute()
const router = useRouter()
const defaults = { search: '', type: '', difficulty: '', ingredient: '', sort: 'new' }
const filters = reactive({ ...defaults })

function queryFilters() {
  return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [
    key, typeof route.query[key] === 'string' ? route.query[key] : fallback,
  ]))
}

watch(() => route.query, () => Object.assign(filters, queryFilters()), { immediate: true })
const { data, error, loading, reload } = useResource(async signal => {
  const [recipes, authors, likes] = await Promise.all([
    api('/recipes', { params: queryFilters(), signal }),
    api('/authors', { signal }),
    api('/likes', { signal }),
  ])
  return { recipes, authors, likes }
}, [() => route.query, () => session.value?.accessToken])

function search() {
  const query = Object.fromEntries(Object.entries(filters).filter(([key, value]) => value && value !== defaults[key]))
  if (router.resolve({ name: 'catalog', query }).fullPath === route.fullPath) reload()
  else router.replace({ name: 'catalog', query })
}

function clear() {
  Object.assign(filters, defaults)
  search()
}
</script>

<template>
  <section aria-labelledby="catalog-title">
    <h1 id="catalog-title">Рецепты</h1>
    <RecipeFilters :filters="filters" @search="search" @clear="clear" />
    <RequestState :loading="loading" :error="error" @retry="reload" />
    <div v-if="data" :aria-busy="loading">
      <p class="mb-2" role="status">Найдено рецептов: {{ data.recipes.length }}</p>
      <RecipeList v-bind="data" />
    </div>
  </section>
</template>
