<script setup>
import { ref } from 'vue';

const emit = defineEmits(['change']);
const cuisine = ref('');
const district = ref('');
const price = ref('');

function sendFilters() {
  emit('change', {
    cuisine: cuisine.value,
    district: district.value,
    price_lte: price.value,
  });
}

function resetFilters() {
  cuisine.value = '';
  district.value = '';
  price.value = '';
  sendFilters();
}
</script>

<template>
  <form class="bg-body border rounded-3 p-3 p-md-4 mb-4"
    @change="sendFilters" @reset.prevent="resetFilters" @submit.prevent>
    <div class="row g-3 align-items-end">
      <div class="col-sm">
        <label for="cuisine" class="form-label">Кухня</label>
        <select id="cuisine" v-model="cuisine" class="form-select">
          <option value="">Любая</option>
          <option>Итальянская</option>
          <option>Грузинская</option>
          <option>Паназиатская</option>
        </select>
      </div>
      <div class="col-sm">
        <label for="district" class="form-label">Район</label>
        <select id="district" v-model="district" class="form-select">
          <option value="">Любой</option>
          <option>Центральный</option>
          <option>Петроградский</option>
        </select>
      </div>
      <div class="col-sm">
        <label for="price" class="form-label">Средний чек</label>
        <select id="price" v-model="price" class="form-select">
          <option value="">Любой</option>
          <option value="1500">До 1 500 ₽</option>
          <option value="2000">До 2 000 ₽</option>
          <option value="2500">До 2 500 ₽</option>
        </select>
      </div>
      <div class="col-sm-auto">
        <button type="reset" class="btn btn-secondary w-100">Сбросить</button>
      </div>
    </div>
  </form>
</template>
