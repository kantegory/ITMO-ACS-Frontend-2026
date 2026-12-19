<script setup>
import { ref, watch } from 'vue';
import RestaurantCard from '../components/RestaurantCard.vue';
import RestaurantFilters from '../components/RestaurantFilters.vue';
import { useApi } from '../composables/useApi.js';

const { get } = useApi();
const filters = ref({});
const restaurants = ref([]);
const loading = ref(true);
const error = ref('');

watch(filters, async (values, previous, onCleanup) => {
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  loading.value = true;
  error.value = '';

  const params = Object.fromEntries(Object.entries(values).filter(([, value]) => value));
  try {
    restaurants.value = await get('/restaurants', params, controller.signal);
  } catch {
    if (!controller.signal.aborted) error.value = 'Не удалось загрузить рестораны.';
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}, { immediate: true });
</script>

<template>
  <p class="mb-2">Санкт-Петербург</p>
  <h1 class="mb-2">Найти ресторан</h1>
  <p class="text-body-secondary mb-4">Выберите кухню, район и средний чек.</p>
  <RestaurantFilters @change="filters = $event" />
  <p v-if="error" class="text-danger" role="alert">{{ error }}</p>
  <p v-else class="text-body-secondary" role="status">
    <template v-if="loading">Загрузка ресторанов…</template>
    <template v-else-if="restaurants.length">Найдено ресторанов: {{ restaurants.length }}</template>
    <template v-else>По этим фильтрам ничего не нашлось.</template>
  </p>
  <div v-if="!loading && !error" class="row g-4">
    <div v-for="restaurant in restaurants" :key="restaurant.id" class="col-md-6 col-lg-4">
      <RestaurantCard :restaurant="restaurant" />
    </div>
  </div>
</template>
