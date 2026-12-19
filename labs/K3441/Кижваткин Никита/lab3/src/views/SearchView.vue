<script setup>
import AsyncState from '@/components/AsyncState.vue';
import RestaurantCard from '@/components/RestaurantCard.vue';
import RestaurantFilters from '@/components/RestaurantFilters.vue';
import SvgIcon from '@/components/SvgIcon.vue';
import { useFormat } from '@/composables/useFormat';
import { useRestaurantSearch } from '@/composables/useRestaurantSearch';

const { filters, restaurants, loading, error, search, reset } = useRestaurantSearch();
const { plural } = useFormat();

function resetAll() {
  reset();
  search();
}
</script>

<template>
  <section class="hero py-5 mb-4">
    <div class="container">
      <h1 class="display-5 fw-bold">Найдите столик на вечер</h1>
      <p class="lead mb-4">Рестораны Москвы и Петербурга, онлайн-бронирование за минуту.</p>
      <form class="row g-2" role="search" @submit.prevent="search">
        <div class="col-md-8">
          <label class="visually-hidden" for="q">Поиск по названию ресторана</label>
          <input id="q" v-model.trim="filters.q" class="form-control form-control-lg" type="search" placeholder="Название ресторана">
        </div>
        <div class="col-md-4 d-grid">
          <button class="btn btn-dark btn-lg" type="submit"><SvgIcon name="search" /> Найти</button>
        </div>
      </form>
    </div>
  </section>

  <div class="container pb-5">
    <div class="row g-4">
      <aside class="col-lg-3" aria-label="Фильтры">
        <RestaurantFilters :filters="filters" @reset="resetAll" />
      </aside>

      <section class="col-lg-9" aria-labelledby="results-title">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2 id="results-title" class="h6 mb-0 text-muted-tb" aria-live="polite">
            {{ loading ? 'Загрузка…' : `Найдено: ${restaurants.length} ${plural(restaurants.length, 'ресторан', 'ресторана', 'ресторанов')}` }}
          </h2>
          <label class="visually-hidden" for="sort">Сортировка</label>
          <select id="sort" v-model="filters.sort" class="form-select w-auto">
            <option value="rating:desc">По рейтингу</option>
            <option value="price_level:asc">Сначала дешевле</option>
            <option value="price_level:desc">Сначала дороже</option>
            <option value="name:asc">По названию</option>
          </select>
        </div>

        <AsyncState :loading="loading && !restaurants.length" :error="error">
          <p v-if="!restaurants.length" class="text-muted-tb">По заданным фильтрам ничего не нашлось.</p>
          <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4" :aria-busy="loading">
            <div v-for="r in restaurants" :key="r.id" class="col">
              <RestaurantCard :restaurant="r" />
            </div>
          </div>
        </AsyncState>
      </section>
    </div>
  </div>
</template>
