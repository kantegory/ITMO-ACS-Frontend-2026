<script setup>
import { difficulties, dishTypes } from '../recipe-fields.js'

defineProps({
  ingredients: {
    type: Array,
    required: true,
  },
})

const search = defineModel('search', { type: String, required: true })
const type = defineModel('type', { type: String, required: true })
const difficulty = defineModel('difficulty', { type: String, required: true })
const ingredient = defineModel('ingredient', { type: String, required: true })
const emit = defineEmits(['reset'])
</script>

<template>
  <form
    class="surface content-panel mb-4 mb-lg-5"
    role="search"
    aria-label="Поиск и фильтры"
    @submit.prevent
    @reset.prevent="emit('reset')"
  >
    <div class="row g-3">
      <div class="col-lg-5">
        <label class="form-label" for="recipe-search">Поиск по названию</label>
        <input
          id="recipe-search"
          v-model="search"
          class="form-control"
          type="search"
          placeholder="Например, шакшука"
        >
      </div>
      <div class="col-sm-6 col-lg">
        <label class="form-label" for="meal-type">Тип блюда</label>
        <select id="meal-type" v-model="type" class="form-select">
          <option value="">Все типы</option>
          <option v-for="name in dishTypes" :key="name" :value="name">{{ name }}</option>
        </select>
      </div>
      <div class="col-sm-6 col-lg">
        <label class="form-label" for="difficulty">Сложность</label>
        <select id="difficulty" v-model="difficulty" class="form-select">
          <option value="">Любая</option>
          <option v-for="name in difficulties" :key="name" :value="name">{{ name }}</option>
        </select>
      </div>
      <div class="col-sm-8 col-lg">
        <label class="form-label" for="ingredient">Ингредиент</label>
        <select id="ingredient" v-model="ingredient" class="form-select">
          <option value="">Любой</option>
          <option v-for="name in ingredients" :key="name" :value="name">{{ name }}</option>
        </select>
      </div>
      <div class="col-sm-4 col-lg-auto align-self-end">
        <button class="btn btn-outline-secondary w-100" type="reset" aria-label="Сбросить фильтры">
          Сбросить
        </button>
      </div>
    </div>
  </form>
</template>
