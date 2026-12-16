<script setup>
import {ref} from 'vue';
import PropertyCard from '../components/PropertyCard.vue';
import {useProperties} from '../composables/useProperties';
import {catalogSearch} from '../composables/useCatalogSearch';

const type = ref('');
const city = ref('');
const maxPrice = ref(200000);
const appliedMaxPrice = ref(200000);
const {properties, loading, error} = useProperties({query: catalogSearch, type, city, maxPrice: appliedMaxPrice});
const cities = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург'];

function resetFilters() {
  type.value = '';
  city.value = '';
  maxPrice.value = 200000;
  appliedMaxPrice.value = 200000;
}

function applyPriceFilter() {
  appliedMaxPrice.value = maxPrice.value;
}
</script>

<template>
  <main id="main-content" tabindex="-1">
    <section class="hero">
      <div class="container hero-content"><h1>Найдите идеальное жильё</h1>
        <p class="hero-copy">Ну или останьтесь без дома(</p></div>
    </section>
    <section id="catalog" class="container catalog-section">
      <div class="section-heading"><h2>Найденные объекты</h2><span v-if="loading && properties.length"
                                                                   class="catalog-refresh" role="status"
                                                                   aria-label="Загрузка каталога..."><span
          class="spinner-border spinner-border-sm" aria-hidden="true"></span></span></div>
      <div class="filters">
        <label><span class="field-label">Тип недвижимости</span><select v-model="type">
          <option value="">Любой</option>
          <option value="apartment">Квартира</option>
          <option value="house">Дом</option>
        </select></label>
        <label><span class="field-label">Город</span><select v-model="city">
          <option value="">Любой</option>
          <option v-for="item in cities" :key="item">{{ item }}</option>
        </select></label>
        <label class="price-filter"><span class="field-label">Максимальная цена: <span
            class="text-primary">{{ Number(maxPrice).toLocaleString('ru-RU') }} ₽</span></span><input
            v-model.number="maxPrice" type="range" min="10000" max="200000" step="5000"
            :aria-valuetext="Number(maxPrice).toLocaleString('ru-RU') + ' рублей'" @change="applyPriceFilter"></label>
        <button class="btn btn-outline-secondary w-100 reset-button" type="button" @click="resetFilters">
          <svg class="icon" aria-hidden="true">
            <use href="/assets/icons.svg#x-circle"></use>
          </svg>
          Сброс
        </button>
      </div>
      <p v-if="loading && !properties.length" class="state-message" role="status">Загрузка каталога...</p>
      <p v-if="error" class="state-message error-message" role="alert">{{ error }}</p>
      <p v-if="!loading && !error" class="visually-hidden" role="status">
        {{ properties.length ? `Количество найденных объектов: ${properties.length}` : 'Объекты не найдены.' }}</p>
      <div v-if="properties.length" class="property-grid" :aria-busy="loading">
        <PropertyCard v-for="property in properties" :key="property.id" :property="property"/>
      </div>
      <div v-else-if="!loading && !error" class="empty-state"><h3>Ничего не найдено</h3>
        <p>Попробуйте изменить параметры поиска.</p></div>
    </section>
  </main>
</template>
