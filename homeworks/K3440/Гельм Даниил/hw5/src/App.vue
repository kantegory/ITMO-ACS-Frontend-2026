<script setup>
import { computed, ref } from 'vue';
import RestaurantCard from './components/RestaurantCard.vue';
import RestaurantFilters from './components/RestaurantFilters.vue';
import restaurants from './restaurants.json';

const filters = ref({});
const results = computed(() => restaurants.filter((restaurant) => {
  const { cuisine, district, price_lte: maxPrice } = filters.value;
  return (!cuisine || restaurant.cuisine === cuisine)
    && (!district || restaurant.district === district)
    && (!maxPrice || restaurant.price <= Number(maxPrice));
}));
</script>

<template>
  <header class="site-header">
    <div class="container py-3 fw-bold">Столик</div>
  </header>
  <main class="container py-4 py-md-5">
    <p class="mb-2">Санкт-Петербург</p>
    <h1 class="mb-2">Найти ресторан</h1>
    <p class="text-body-secondary mb-4">Выберите кухню, район и средний чек.</p>
    <RestaurantFilters @change="filters = $event" />
    <p class="text-body-secondary" role="status">
      {{ results.length ? 'Найдено ресторанов: ' + results.length : 'По этим фильтрам ничего не нашлось.' }}
    </p>
    <div class="row g-4">
      <div v-for="restaurant in results" :key="restaurant.id" class="col-md-6 col-lg-4">
        <RestaurantCard :restaurant="restaurant" />
      </div>
    </div>
  </main>
</template>
