<script setup>
import { computed, onMounted, reactive, useTemplateRef } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import RequestError from '../components/RequestError.vue';
import RestaurantCard from '../components/RestaurantCard.vue';
import RestaurantFilters from '../components/RestaurantFilters.vue';
import { bookingApi } from '../api/booking.js';
import { useRequest } from '../composables/useRequest.js';
import { catalogLink } from '../navigation.js';

const { data, pending, error, load } = useRequest(bookingApi.restaurants);
const filterForm = useTemplateRef('filterForm');
const filters = reactive({ query: '', cuisine: '', district: '', price: '' });
const priceFilters = {
  low: price => price < 2000,
  middle: price => price >= 2000 && price <= 3000,
  high: price => price > 3000,
};

const restaurants = computed(() => data.value ?? []);
const cuisines = computed(() => new Map(restaurants.value.map(item => [item.cuisine, item.cuisineName])));
const districts = computed(() => new Map(restaurants.value.map(item => [item.district, item.districtName])));
const hasFilters = computed(() => Object.values(filters).some(Boolean));
const matches = computed(() => {
  const { query, cuisine, district, price } = filters;
  const search = query.trim().toLocaleLowerCase('ru-RU');
  return restaurants.value.filter(restaurant =>
    restaurant.name.toLocaleLowerCase('ru-RU').includes(search)
    && (!cuisine || restaurant.cuisine === cuisine)
    && (!district || restaurant.district === district)
    && (!price || priceFilters[price](restaurant.price)),
  );
});

function resetFilters() {
  Object.assign(filters, { query: '', cuisine: '', district: '', price: '' });
  filterForm.value.focusSearch();
}

onMounted(load);
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-content">
      <p class="hero-location"><AppIcon name="pin" /> Санкт-Петербург</p>
      <h1 id="hero-title">Найдите свой<br>столик в городе</h1>
      <p class="hero-description">От тихих бистро до ресторанов для особого вечера. Выберите место и забронируйте столик.</p>
      <RouterLink class="btn btn-cream" :to="catalogLink">Найти ресторан <AppIcon name="right" /></RouterLink>
    </div>
  </section>

  <section id="catalog" class="catalog" aria-labelledby="catalog-title">
    <div class="section-heading">
      <h2 id="catalog-title">Рестораны Петербурга</h2>
    </div>
    <RestaurantFilters ref="filterForm" v-model:query="filters.query" v-model:cuisine="filters.cuisine"
                       v-model:district="filters.district" v-model:price="filters.price"
                       :cuisines="cuisines" :districts="districts" />
    <div class="results-toolbar">
      <p role="status">{{ pending ? 'Загружаем рестораны…' : error ? '' : 'Найдено: ' + matches.length }}</p>
      <button v-if="hasFilters" class="btn btn-link btn-reset" type="button" @click="resetFilters">
        Сбросить фильтры
      </button>
    </div>
    <RequestError v-if="error" :message="error.message" @retry="load" />
    <template v-else-if="!pending">
      <div v-if="matches.length" class="row g-4">
        <div v-for="restaurant in matches" :key="restaurant.id" class="col-md-6 col-lg-4">
          <RestaurantCard :restaurant="restaurant" />
        </div>
      </div>
      <div v-else class="empty-state">
        <h3>Рестораны не найдены</h3>
        <p>Попробуйте изменить запрос или сбросить фильтры.</p>
      </div>
    </template>
  </section>
</template>
