<script setup>
import { DIFFICULTIES, TYPES } from '../validation.js'

defineProps({ filters: { type: Object, required: true } })
defineEmits(['search', 'clear'])
</script>

<template>
  <form class="mb-3" role="search" aria-label="Поиск рецептов" @submit.prevent="$emit('search')">
    <div class="row g-2 mb-2">
      <div class="col-sm-6 col-md-4">
        <label for="search" class="form-label">Название или описание</label>
        <input id="search" v-model="filters.search" class="form-control form-control-sm" type="search" maxlength="100">
      </div>
      <div class="col-sm-6 col-md-2">
        <label for="type" class="form-label">Тип блюда</label>
        <select id="type" v-model="filters.type" class="form-select form-select-sm">
          <option value="">Все</option>
          <option v-for="type in TYPES" :key="type">{{ type }}</option>
        </select>
      </div>
      <div class="col-sm-6 col-md-2">
        <label for="difficulty" class="form-label">Сложность</label>
        <select id="difficulty" v-model="filters.difficulty" class="form-select form-select-sm">
          <option value="">Все</option>
          <option v-for="difficulty in DIFFICULTIES" :key="difficulty">{{ difficulty }}</option>
        </select>
      </div>
      <div class="col-sm-6 col-md-4">
        <label for="ingredient" class="form-label">Ингредиент</label>
        <input id="ingredient" v-model="filters.ingredient" class="form-control form-control-sm" maxlength="80">
      </div>
    </div>
    <div class="actions">
      <label for="sort">Порядок</label>
      <select id="sort" v-model="filters.sort" class="form-select form-select-sm w-auto">
        <option value="new">Сначала новые</option>
        <option value="quick">Сначала быстрые</option>
      </select>
      <button class="btn btn-secondary btn-sm" type="submit">Найти</button>
      <button class="btn btn-link btn-sm p-0" type="button" @click="$emit('clear')">Сбросить</button>
    </div>
  </form>
</template>
