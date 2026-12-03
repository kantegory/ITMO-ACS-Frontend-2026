<script setup>
import { ref, watch } from 'vue'
import { getRestaurants } from '../api/restaurants'
import { useLoad } from '../composables/useLoad'
import RestaurantCard from '../components/RestaurantCard.vue'

const name = ref('')
const cuisine = ref('')
const location = ref('')
const price = ref('')
const restaurants = ref([])
const { loading, error, load } = useLoad()
let requestNumber = 0

async function search() {
  const number = ++requestNumber
  const params = {}
  if (name.value.trim()) params.name_like = name.value.trim()
  if (cuisine.value) params.cuisine = cuisine.value
  if (location.value) params.location = location.value
  if (price.value) params.price_lte = price.value
  const result = await load(() => getRestaurants(params))
  if (number === requestNumber) restaurants.value = result || []
}
function reset() { name.value = ''; cuisine.value = ''; location.value = ''; price.value = '' }
watch([name, cuisine, location, price], search, { immediate: true })
</script>

<template>
  <main class="container py-4">
    <h1 class="h2 mb-2">Найти ресторан</h1>
    <p class="text-secondary mb-4">Выберите место и забронируйте столик на удобное время.</p>
    <form class="row g-3 align-items-end filter-box mb-4" @submit.prevent>
      <div class="col-12"><label for="searchName" class="form-label">Название ресторана</label><input id="searchName" v-model="name" class="form-control" type="search" placeholder="Например, Сакура"></div>
      <div class="col-12 col-md-4"><label for="cuisine" class="form-label">Кухня</label><select id="cuisine" v-model="cuisine" class="form-select"><option value="">Любая</option><option>Итальянская</option><option>Грузинская</option><option>Японская</option><option>Русская</option></select></div>
      <div class="col-12 col-md-4"><label for="location" class="form-label">Район</label><select id="location" v-model="location" class="form-select"><option value="">Любой</option><option>Центр</option><option>Петроградский</option><option>Василеостровский</option><option>Московский</option></select></div>
      <div class="col-12 col-md-3"><label for="price" class="form-label">Средний чек</label><select id="price" v-model="price" class="form-select"><option value="">Любой</option><option value="1000">До 1000 ₽</option><option value="1500">До 1500 ₽</option><option value="2000">До 2000 ₽</option></select></div>
      <div class="col-12 col-md-1"><button class="btn btn-outline-secondary w-100" type="button" title="Сбросить фильтры" aria-label="Сбросить фильтры" @click="reset">×</button></div>
    </form>
    <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
    <p v-else class="small text-secondary" aria-live="polite">{{ loading ? 'Загрузка...' : `Найдено ресторанов: ${restaurants.length}` }}</p>
    <div class="row g-4"><div v-for="item in restaurants" :key="item.id" class="col-12 col-md-6 col-lg-4"><RestaurantCard :restaurant="item" /></div></div>
    <p v-if="!loading && !error && !restaurants.length" class="text-secondary">По таким фильтрам ресторанов нет. Попробуйте выбрать другие.</p>
  </main>
</template>
