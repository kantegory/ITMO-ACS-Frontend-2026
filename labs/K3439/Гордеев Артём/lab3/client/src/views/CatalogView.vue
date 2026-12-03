<template>
  <base-layout>
    <div class="container">
      <section
        class="p-4 p-md-5 mb-4 rounded-3 text-white shadow-sm"
        style="background: linear-gradient(135deg, #d9534f 0%, #b52b27 100%);"
        aria-labelledby="banner-heading"
        role="search"
      >
        <div class="col-md-8 mx-auto text-center">
          <h1 id="banner-heading" class="display-6 fw-bold">Отравись-ка: рецепты с огоньком</h1>
          <p class="fs-6 mb-4 opacity-75">
            Проверенные домашние блюда, авторские секреты и кулинарные эксперименты
          </p>

          <form role="search" aria-label="Поиск по рецептам" @submit.prevent>
            <div class="input-group input-group-lg shadow-sm hero-search-group">
              <span class="input-group-text bg-white border-0" id="search-addon">
                <svg class="icon text-muted" aria-hidden="true">
                  <use xlink:href="#search" />
                </svg>
              </span>
              <label for="search-input" class="visually-hidden">Поиск по рецептам</label>
              <input
                id="search-input"
                v-model="searchQuery"
                type="search"
                class="form-control border-0"
                placeholder="Поиск по названию блюда или ингредиентам..."
                aria-label="Поиск по рецептам"
                aria-describedby="search-addon"
              />
              <button class="btn btn-warning fw-bold px-4 text-dark" type="submit">Найти</button>
            </div>
          </form>
        </div>
      </section>

      <section aria-label="Фильтры каталога рецептов">
        <recipe-filters
          v-model:category="selectedCategory"
          v-model:difficulty="selectedDifficulty"
        />

        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2 id="catalog-heading" class="h4 fw-bold mb-0">Каталог рецептов</h2>
          <span class="text-muted small" aria-live="polite">
            {{
              recipesStore.loading
                ? 'Загрузка рецептов...'
                : `Найдено рецептов: ${filteredRecipes.length}`
            }}
          </span>
        </div>

        <div v-if="recipesStore.loading" class="text-center py-5">
          <div class="spinner-border text-danger" role="status">
            <span class="visually-hidden">Загрузка рецептов...</span>
          </div>
          <p class="text-muted mt-2">Загружаем аппетитные рецепты...</p>
        </div>

        <div v-else-if="loadError" class="alert alert-warning" role="alert">
          {{ loadError }}
        </div>

        <div
          v-else-if="filteredRecipes.length"
          class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4"
          aria-live="polite"
        >
          <recipe-card
            v-for="recipe in filteredRecipes"
            :key="recipe.id"
            :recipe="recipe"
          />
        </div>

        <div v-else class="text-center py-5">
          <p class="fs-5 text-muted">
            Рецептов не найдено. Попробуйте изменить параметры поиска.
          </p>
          <button type="button" class="btn btn-outline-danger btn-sm" @click="resetFilters">
            Сбросить фильтры
          </button>
        </div>
      </section>
    </div>
  </base-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseLayout from '@/layouts/BaseLayout.vue'
import RecipeFilters from '@/components/recipes/RecipeFilters.vue'
import RecipeCard from '@/components/recipes/RecipeCard.vue'
import { useRecipesStore } from '@/stores/recipes'
import { useRecipeFilter } from '@/composables/useRecipeFilter'

const recipesStore = useRecipesStore()
const loadError = ref('')

const recipesRef = computed(() => recipesStore.recipes)
const {
  searchQuery,
  selectedCategory,
  selectedDifficulty,
  filteredRecipes,
  resetFilters
} = useRecipeFilter(recipesRef)

onMounted(async () => {
  if (!recipesStore.recipes.length) {
    try {
      await recipesStore.loadRecipes()
    } catch (err) {
      loadError.value = 'Не удалось загрузить каталог рецептов с сервера.'
      console.error(err)
    }
  }
})
</script>
