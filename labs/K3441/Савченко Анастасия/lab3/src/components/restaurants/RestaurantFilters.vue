<template>
  <form class="card card-body" aria-labelledby="filtersTitle" @submit.prevent="search">
    <h2 class="h5" id="filtersTitle">Фильтры</h2>

    <div class="mb-3">
      <label for="search" class="form-label">Название</label>
      <input type="text" class="form-control" id="search" v-model.trim="form.name_like">
    </div>

    <div class="mb-3">
      <label for="cuisine" class="form-label">Кухня</label>
      <select class="form-select" id="cuisine" v-model="form.cuisine">
        <option value="">Любая</option>
        <option v-for="cuisine in cuisines" :key="cuisine" :value="cuisine">{{ cuisine }}</option>
      </select>
    </div>

    <div class="mb-3">
      <label for="city" class="form-label">Город</label>
      <select class="form-select" id="city" v-model="form.city">
        <option value="">Любой</option>
        <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
      </select>
    </div>

    <div class="mb-3">
      <label for="price" class="form-label">Цена</label>
      <select class="form-select" id="price" v-model="form.price">
        <option value="">Любая</option>
        <option value="₽">Недорого</option>
        <option value="₽₽">Средне</option>
        <option value="₽₽₽">Дорого</option>
      </select>
    </div>

    <button type="submit" class="btn btn-primary">Найти</button>
  </form>
</template>

<script>
export default {
  name: 'RestaurantFilters',

  props: {
    filters: {
      type: Object,
      required: true
    }
  },

  emits: ['search'],

  data() {
    return {
      cuisines: ['Итальянская', 'Японская', 'Грузинская'],
      cities: ['Санкт-Петербург', 'Москва'],
      form: {
        name_like: this.filters.name_like || '',
        cuisine: this.filters.cuisine || '',
        city: this.filters.city || '',
        price: this.filters.price || ''
      }
    }
  },

  methods: {
    search() {
      this.$emit('search', { ...this.form })
    }
  }
}
</script>
