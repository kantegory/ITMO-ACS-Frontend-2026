<script setup>
import { computed, reactive } from 'vue'
import { getRecipes } from '../api/recipes.js'
import RecipeCard from '../components/RecipeCard.vue'
import RecipeFilters from '../components/RecipeFilters.vue'
import { useAsyncData } from '../composables/useAsyncData.js'

function normalizeSearch(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim().replace(/\s+/g, ' ')
}

const emptyFilters = { search: '', type: '', difficulty: '', ingredient: '' }
const filters = reactive({ ...emptyFilters })
const { data: recipes, error, loading, reload } = useAsyncData(getRecipes)

const query = computed(() => normalizeSearch(filters.search))
const hasFilters = computed(() =>
  Boolean(query.value || filters.type || filters.difficulty || filters.ingredient),
)
const indexedRecipes = computed(() =>
  (recipes.value ?? []).map(recipe => ({
    recipe,
    title: normalizeSearch(recipe.title),
    ingredients: recipe.ingredients.flatMap(item => item.filterNames ?? [item.name]),
  })),
)
const ingredients = computed(() =>
  [...new Set(indexedRecipes.value.flatMap(item => item.ingredients))].sort((a, b) => a.localeCompare(b, 'ru')),
)
const matchingRecipes = computed(() => {
  const { type, difficulty, ingredient } = filters
  return indexedRecipes.value
    .filter(item =>
      item.title.includes(query.value) &&
      (!type || item.recipe.type === type) &&
      (!difficulty || item.recipe.difficulty === difficulty) &&
      (!ingredient || item.ingredients.includes(ingredient)),
    )
    .map(item => item.recipe)
})
const resultsStatus = computed(() => {
  if (loading.value) return 'Загрузка…'
  if (error.value) return ''
  const label = hasFilters.value ? 'Найдено' : 'Всего'
  return `${label} ${matchingRecipes.value.length}`
})

function resetFilters() {
  Object.assign(filters, emptyFilters)
}
</script>

<template>
  <h1 class="page-title mb-4">Каталог рецептов</h1>
  <RecipeFilters
    v-model:search="filters.search"
    v-model:type="filters.type"
    v-model:difficulty="filters.difficulty"
    v-model:ingredient="filters.ingredient"
    :ingredients="ingredients"
    @reset="resetFilters"
  />

  <section aria-labelledby="results-title">
    <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-3">
      <h2 id="results-title" class="h4 mb-0">{{ hasFilters ? 'Результаты поиска' : 'Все рецепты' }}</h2>
      <p class="text-body-secondary mb-0" role="status">{{ resultsStatus }}</p>
    </div>

    <div v-if="error" class="surface content-panel">
      <p class="mb-3" role="alert">Не удалось загрузить рецепты.</p>
      <button class="btn btn-outline-secondary" type="button" @click="reload">Повторить</button>
    </div>
    <template v-else-if="!loading">
      <div v-if="matchingRecipes.length" class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        <div v-for="recipe in matchingRecipes" :key="recipe.id" class="col">
          <RecipeCard :recipe="recipe" />
        </div>
      </div>
      <p v-else class="surface content-panel mb-0">Рецепты не найдены.</p>
    </template>
  </section>
</template>
