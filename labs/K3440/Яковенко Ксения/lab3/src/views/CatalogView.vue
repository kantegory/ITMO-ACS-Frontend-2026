<script setup>
import { computed, reactive } from 'vue'
import { useRecipes } from '../composables/useRecipes.js'
import { types, difficulties, filterRecipes } from '../lib/recipes.js'
import IngredientPicker from '../components/IngredientPicker.vue'
import RecipeCard from '../components/RecipeCard.vue'
const { recipes, ingredients } = useRecipes()
const defaults = () => ({
  query: '',
  time: '',
  type: '',
  difficulty: '',
  ingredients: [],
  sort: 'new',
})
const filters = reactive(defaults())
const visible = computed(() => filterRecipes(recipes.value, filters))
</script>
<template>
  <header class="vue-page-header">
    <div>
      <p class="eyebrow">Коллекция рецептов</p>
      <h1>Что приготовим?</h1>
    </div>
    <RouterLink class="btn btn-outline-dark" to="/profile?publish=1"
      >Добавить рецепт</RouterLink
    >
  </header>
  <p>Простые блюда, любимые сочетания и немного экспериментов.</p>
  <section class="vue-filters" aria-label="Поиск и фильтры">
    <label class="search-label"
      >Поиск по названию<input
        v-model="filters.query"
        class="form-control"
        type="search"
        placeholder="Какой рецепт ищем?"
    /></label>
    <div class="form-grid">
      <label
        >Время приготовления<select v-model="filters.time" class="form-select">
          <option value="">Любое</option>
          <option value="15">До 15 минут</option>
          <option value="30">До 30 минут</option>
          <option value="45">До 45 минут</option>
          <option value="60">До часа</option>
        </select></label
      ><label
        >Тип блюда<select v-model="filters.type" class="form-select">
          <option value="">Все блюда</option>
          <option v-for="(label, key) in types" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      ><label
        >Сложность<select v-model="filters.difficulty" class="form-select">
          <option value="">Любая</option>
          <option v-for="(label, key) in difficulties" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      ><label
        >Сначала<select v-model="filters.sort" class="form-select">
          <option value="new">Новые</option>
          <option value="time">Быстрые</option>
        </select></label
      >
    </div>
    <IngredientPicker v-model="filters.ingredients" :options="ingredients" />
    <p class="muted-text small">
      Блюдо должно содержать все выбранные ингредиенты.
    </p>
    <button class="plain-button" @click="Object.assign(filters, defaults())">
      Сбросить фильтры
    </button>
  </section>
  <p role="status" data-testid="result-count">
    Найдено рецептов: {{ visible.length }}
  </p>
  <RecipeCard v-for="recipe in visible" :key="recipe.id" :recipe="recipe" />
  <p v-if="!visible.length">
    Таких рецептов пока нет. Попробуйте изменить фильтры.
  </p>
</template>
