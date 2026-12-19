<script setup>
import { reactive } from 'vue'

defineProps({ categories: Array })
const emit = defineEmits(['search'])
const defaults = {
  text: '', category: '', shape: '', material: '', color: '',
  priceMin: '', priceMax: '', handmade: false, sort: ''
}
const filters = reactive({ ...defaults })

const SORT_OPTIONS = {
  price_asc: { _sort: "price", _order: "asc" },
  price_desc: { _sort: "price", _order: "desc" },
  rating: { _sort: "rating_avg", _order: "desc" },
};

// _like в json-server работает через регулярное выражение, поэтому спецсимволы экранируем
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function submit() {
  const { text, category, shape, material, color, priceMin, priceMax, handmade, sort } = filters
  const params = { ...SORT_OPTIONS[sort] }
  if (text.trim()) params.title_like = escapeRegExp(text.trim())
  if (category !== '') params.categoryId = category
  if (shape) params.shape = shape
  if (material.trim()) params.material_like = escapeRegExp(material.trim())
  if (color.trim()) params.color_like = escapeRegExp(color.trim())
  if (priceMin !== '') params.price_gte = priceMin
  if (priceMax !== '') params.price_lte = priceMax
  if (handmade) params.is_handmade = true
  emit('search', params)
}

function reset() {
  Object.assign(filters, defaults)
  submit()
}
</script>

<template>
  <form @submit.prevent="submit"
    id="filter-form"
    role="search"
    aria-labelledby="filter-title"
    class="border rounded p-3 filter-panel"
  >
    <h2 id="filter-title" class="h5">Поиск и фильтры</h2>

    <div class="mb-3">
      <label for="f-text" class="form-label">Название</label>
      <input
        type="text"
        id="f-text" v-model="filters.text"
        class="form-control"
        autocomplete="off"
      />
    </div>

    <div class="mb-3">
      <label for="f-category" class="form-label">Категория</label>
      <div class="select-wrapper">
        <select id="f-category" v-model="filters.category" class="form-select">
          <option value="">Все</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.title }}</option>
        </select>
        <svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/sprite.svg#icon-chevron"></use></svg>
      </div>
    </div>

    <div class="mb-3">
      <label for="f-shape" class="form-label">Форма</label>
      <div class="select-wrapper">
        <select id="f-shape" v-model="filters.shape" class="form-select">
          <option value="">Любая</option>
          <option value="RECTANGLE">Прямоугольник</option>
          <option value="SQUARE">Квадрат</option>
          <option value="CIRCLE">Круг</option>
          <option value="ELLIPSE">Овал</option>
          <option value="RUNNER">Дорожка</option>
        </select>
        <svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/sprite.svg#icon-chevron"></use></svg>
      </div>
    </div>

    <div class="mb-3">
      <label for="f-material" class="form-label">Материал</label>
      <input
        type="text"
        id="f-material" v-model="filters.material"
        class="form-control"
        autocomplete="off"
      />
    </div>

    <div class="mb-3">
      <label for="f-color" class="form-label">Цвет</label>
      <input
        type="text"
        id="f-color" v-model="filters.color"
        class="form-control"
        autocomplete="off"
      />
    </div>

    <fieldset class="mb-3">
      <legend class="form-label fs-6">Цена, ₽</legend>
      <div class="input-group">
        <label for="f-price-min" class="visually-hidden"
          >Цена от, ₽</label
        >
        <input
          type="number"
          id="f-price-min" v-model="filters.priceMin"
          class="form-control"
          placeholder="от"
          min="0"
        />
        <label for="f-price-max" class="visually-hidden"
          >Цена до, ₽</label
        >
        <input
          type="number"
          id="f-price-max" v-model="filters.priceMax"
          class="form-control"
          placeholder="до"
          min="0"
        />
      </div>
    </fieldset>

    <div class="form-check mb-3">
      <input type="checkbox" id="f-handmade" v-model="filters.handmade" class="form-check-input" />
      <label for="f-handmade" class="form-check-label"
        >Ручная работа</label
      >
    </div>

    <div class="mb-3">
      <label for="f-sort" class="form-label">Сортировка</label>
      <div class="select-wrapper">
        <select id="f-sort" v-model="filters.sort" class="form-select">
          <option value="">По умолчанию</option>
          <option value="price_asc">Сначала дешёвые</option>
          <option value="price_desc">Сначала дорогие</option>
          <option value="rating">По рейтингу</option>
        </select>
        <svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/sprite.svg#icon-chevron"></use></svg>
      </div>
    </div>

    <button type="submit" class="btn btn-primary w-100 mb-2">
      <svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/sprite.svg#icon-search"></use></svg> Найти
    </button>
    <button
      type="button"
      id="reset-btn" @click="reset"
      class="btn btn-outline-secondary w-100"
    >
      <svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/sprite.svg#icon-reset"></use></svg> Сбросить фильтры
    </button>
  </form>
</template>
