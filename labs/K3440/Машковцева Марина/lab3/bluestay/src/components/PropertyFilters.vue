<script setup>
defineProps({
  cities: {
    type: Array,
    required: true
  }
})

const filters = defineModel({ required: true })

function resetFilters() {
  filters.value = {
    city: '',
    rooms: '',
    minPrice: '',
    maxPrice: ''
  }
}
</script>

<template>
  <form class="filter-panel mb-4" @submit.prevent>
    <div class="row g-3">
      <div class="col-md-6 col-lg-3">
        <label for="city" class="form-label">Город</label>

        <select id="city" v-model="filters.city" class="form-select">
          <option value="">Все города</option>
          <option v-for="city in cities" :key="city" :value="city">
            {{ city }}
          </option>
        </select>
      </div>

      <div class="col-md-6 col-lg-3">
        <label for="rooms" class="form-label">Количество комнат</label>

        <select id="rooms" v-model="filters.rooms" class="form-select">
          <option value="">Любое</option>
          <option value="Студия">Студия</option>
          <option value="1">1 комната</option>
          <option value="2">2 комнаты</option>
          <option value="3">3 комнаты</option>
          <option value="4">4 комнаты</option>
        </select>
      </div>

      <div class="col-md-6 col-lg-3">
        <label for="min-price" class="form-label">Цена от, ₽</label>

        <input
          id="min-price"
          v-model.number="filters.minPrice"
          type="number"
          min="0"
          class="form-control"
          placeholder="От"
        />
      </div>

      <div class="col-md-6 col-lg-3">
        <label for="max-price" class="form-label">Цена до, ₽</label>

        <input
          id="max-price"
          v-model.number="filters.maxPrice"
          type="number"
          min="0"
          class="form-control"
          placeholder="До"
        />
      </div>

      <div class="col-12">
        <button
          type="button"
          class="btn btn-outline-primary"
          @click="resetFilters"
        >
          Сбросить фильтры
        </button>
      </div>
    </div>
  </form>
</template>
