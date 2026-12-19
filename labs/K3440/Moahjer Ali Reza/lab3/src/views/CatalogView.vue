<script setup>
import { getCategories, getCarpets } from '../api'
import { ref, onMounted } from 'vue'
import CatalogFilters from '../components/CatalogFilters.vue'
import CarpetCard from '../components/CarpetCard.vue'

const categories = ref([])
const carpets = ref([])
const loading = ref(true)
const error = ref('')
const categoryError = ref('')
let requestId = 0

async function search(params = {}) {
  const id = ++requestId
  loading.value = true
  error.value = ''
  try {
    const data = await getCarpets(params)
    if (id === requestId) carpets.value = data
  } catch (err) {
    if (id === requestId) error.value = err.message
  } finally {
    if (id === requestId) loading.value = false
  }
}

onMounted(async () => {
  search()
  try {
    categories.value = await getCategories()
  } catch {
    categoryError.value = 'Не удалось загрузить категории.'
  }
})
</script>

<template>
  <h1 class="h2 mb-4">Каталог ковров</h1>
  <div id="message" role="status" aria-live="polite">
    <p v-if="error || categoryError" class="alert alert-danger">{{ error || categoryError }}</p>
  </div>
  <div class="row">
    <div class="col-md-3 mb-4">
      <CatalogFilters :categories="categories" @search="search" />
    </div>
    <section class="col-md-9" aria-labelledby="results-title">
      <h2 id="results-title" class="visually-hidden">Результаты поиска</h2>
      <p id="total" class="text-muted" role="status">
        {{ loading ? 'Загрузка...' : error ? '' : 'Найдено: ' + carpets.length }}
      </p>
      <ul id="carpets" class="row list-unstyled" aria-labelledby="results-title" :aria-busy="loading">
        <li v-if="!loading && !error && !carpets.length" class="col-12">Ничего не найдено</li>
        <li v-for="carpet in carpets" :key="carpet.id" class="col-sm-6 col-lg-4 mb-4">
          <CarpetCard :carpet="carpet" />
        </li>
      </ul>
    </section>
  </div>
</template>
