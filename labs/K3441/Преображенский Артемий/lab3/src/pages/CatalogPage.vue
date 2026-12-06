<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SelectField from '../components/SelectField.vue';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';
import RestaurantCard from '../components/RestaurantCard.vue';
import { cuisines, prices } from '../visit.js';

const route = useRoute();
const router = useRouter();
const { loading, error, errorElement, run } = useRequest();
const filters = reactive({ city: '', cuisine_type: '', price_category: '' });
const restaurants = ref([]);
const searchButton = ref(null);

function load() {
  return run(async () => {
    restaurants.value = await api.restaurants({ ...filters });
  });
}
function search() {
  const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  if (new URLSearchParams(query).toString() === new URLSearchParams(route.query).toString()) load();
  else router.replace({ query });
}
function reset() {
  Object.assign(filters, { city: '', cuisine_type: '', price_category: '' });
  searchButton.value.focus();
  search();
}
for (const key of Object.keys(filters)) filters[key] = String(route.query[key] || '');
onMounted(load);
</script>

<template>
  <p v-if="error" ref="errorElement" class="my-4 text-danger" role="alert" tabindex="-1">
    {{ error }}
  </p>
  <button
    v-if="error"
    class="btn btn-outline-primary mb-4"
    type="button"
    :disabled="loading"
    @click="load"
  >
    Повторить
  </button>
  <h1 class="mb-4">Рестораны</h1>
  <form id="restaurant-search" role="search" @submit.prevent="search">
    <div class="row g-3 align-items-end">
      <div class="col-md-6 col-lg-3">
        <label for="city" class="form-label">Город</label>
        <SelectField>
          <select id="city" v-model="filters.city" class="form-select" :disabled="loading">
            <option value="">Любой город</option>
            <option>Санкт-Петербург</option>
            <option>Москва</option>
          </select>
        </SelectField>
      </div>
      <div class="col-md-6 col-lg-3">
        <label for="cuisine" class="form-label">Кухня</label>
        <SelectField>
          <select
            id="cuisine"
            v-model="filters.cuisine_type"
            class="form-select"
            :disabled="loading"
          >
            <option value="">Любая кухня</option>
            <option v-for="(label, key) in cuisines" :key="key" :value="key">{{ label }}</option>
          </select>
        </SelectField>
      </div>
      <div class="col-md-6 col-lg-3">
        <label for="price" class="form-label">Ценовая категория</label>
        <SelectField>
          <select
            id="price"
            v-model="filters.price_category"
            class="form-select"
            :disabled="loading"
          >
            <option value="">Любая цена</option>
            <option v-for="(label, key) in prices" :key="key" :value="key">{{ label }}</option>
          </select>
        </SelectField>
      </div>
      <div class="col-md-6 col-lg-3">
        <button ref="searchButton" class="btn btn-primary" type="submit" :disabled="loading">
          Найти ресторан
        </button>
      </div>
    </div>
  </form>
  <div class="section-heading">
    <h2>Список ресторанов</h2>
    <div class="d-flex gap-3 align-items-center">
      <p role="status">
        {{
          loading
            ? 'Загружаем рестораны...'
            : error
              ? 'Список не загружен'
              : `Найдено ресторанов: ${restaurants.length}`
        }}
      </p>
      <button class="btn btn-link p-0" type="button" :disabled="loading" @click="reset">
        Сбросить
      </button>
    </div>
  </div>
  <div class="row g-4" :aria-busy="loading">
    <RestaurantCard
      v-for="restaurant in loading || error ? [] : restaurants"
      :key="restaurant.id"
      :restaurant="restaurant"
    />
  </div>
  <div v-if="!loading && !error && !restaurants.length" class="empty-state">
    <h3>Рестораны не найдены</h3>
    <p>Попробуйте другую кухню, город или ценовую категорию.</p>
    <button class="btn btn-outline-primary" type="button" @click="reset">Сбросить фильтры</button>
  </div>
</template>
