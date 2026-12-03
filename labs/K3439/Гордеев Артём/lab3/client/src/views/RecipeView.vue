<template>
  <base-layout>
    <div class="container">
      <div v-if="recipesStore.loading" class="text-center py-5">
        <div class="spinner-border text-danger" role="status">
          <span class="visually-hidden">Загрузка рецепта...</span>
        </div>
      </div>

      <div v-else-if="loadError" class="alert alert-danger" role="alert">
        {{ loadError }}
      </div>

      <template v-else-if="recipe">
        <nav aria-label="Хлебные крошки" class="mb-3">
          <ol class="breadcrumb">
            <li class="breadcrumb-item">
              <router-link :to="{ name: 'catalog' }" class="text-decoration-none">
                Главная
              </router-link>
            </li>
            <li class="breadcrumb-item">
              <router-link :to="{ name: 'catalog' }" class="text-decoration-none">
                Рецепты
              </router-link>
            </li>
            <li class="breadcrumb-item active" aria-current="page">{{ recipe.title }}</li>
          </ol>
        </nav>

        <div class="row g-4">
          <div class="col-lg-8">
            <article class="bg-white p-4 rounded-3 shadow-sm mb-4" aria-labelledby="recipe-title">
              <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <span class="badge bg-danger-subtle text-danger recipe-badge me-1">
                    {{ recipe.cuisine }}
                  </span>
                  <span class="badge bg-warning-subtle text-warning recipe-badge me-1">
                    {{ getCategoryLabel(recipe.category) }}
                  </span>
                  <span class="badge bg-secondary-subtle text-secondary recipe-badge d-inline-flex align-items-center gap-1">
                    <svg class="icon" aria-hidden="true">
                      <use xlink:href="#clock" />
                    </svg>
                    <span>{{ recipe.time || '30 мин' }}</span>
                  </span>
                </div>

                <div class="d-flex gap-2">
                  <button
                    type="button"
                    :class="['btn btn-sm btn-outline-danger btn-like', { liked }]"
                    title="Оценить блюдо"
                    aria-label="Оценить блюдо"
                    @click="recipesStore.toggleLike(recipe.id)"
                  >
                    <svg class="icon me-1" aria-hidden="true">
                      <use :xlink:href="liked ? '#heart-fill' : '#heart'" />
                    </svg>
                    <span class="like-count">{{ recipe.likes || 0 }}</span>
                  </button>
                  <button
                    type="button"
                    :class="['btn btn-sm btn-outline-warning btn-bookmark', { bookmarked }]"
                    title="Сохранить в закладки"
                    aria-label="Сохранить в закладки"
                    @click="recipesStore.toggleBookmark(recipe.id)"
                  >
                    <svg class="icon me-1" aria-hidden="true">
                      <use :xlink:href="bookmarked ? '#bookmark-fill' : '#bookmark'" />
                    </svg>
                    <span>{{ bookmarked ? 'В закладках' : 'В закладки' }}</span>
                  </button>
                </div>
              </div>

              <h1 id="recipe-title" class="h2 fw-bold mb-3">{{ recipe.title }}</h1>
              <p class="lead text-muted fs-6">{{ recipe.desc }}</p>

              <div class="d-flex align-items-center justify-content-between border-top border-bottom py-3 my-3">
                <div class="d-flex align-items-center">
                  <img
                    src="/images/аватар.png"
                    :alt="`Аватар автора ${recipe.author}`"
                    class="rounded-circle me-3"
                    width="48"
                    height="48"
                  />
                  <div>
                    <h2 class="h6 fw-bold mb-0">{{ recipe.author }}</h2>
                    <small class="text-muted">{{ recipe.authorSub }}</small>
                  </div>
                </div>
                <button
                  type="button"
                  :class="[
                    'btn btn-sm d-flex align-items-center gap-1',
                    subscribed ? 'btn-secondary' : 'btn-outline-danger'
                  ]"
                  :aria-label="`Подписаться на ${recipe.author}`"
                  @click="recipesStore.toggleSubscribe(recipe.author)"
                >
                  <svg class="icon" aria-hidden="true">
                    <use :xlink:href="subscribed ? '#check' : '#plus'" />
                  </svg>
                  <span>{{ subscribed ? 'Вы подписаны' : 'Подписаться' }}</span>
                </button>
              </div>

              <div class="mb-4">
                <img
                  :src="resolveImageUrl(recipe.image)"
                  class="recipe-main-img shadow-sm"
                  :alt="`Фото блюда: ${recipe.title}`"
                />
              </div>

              <section aria-labelledby="steps-heading" class="mb-4">
                <h2 id="steps-heading" class="h4 fw-bold mb-3">Пошаговое приготовление</h2>

                <div v-for="(step, idx) in recipe.steps" :key="idx" class="step-card">
                  <div class="d-flex align-items-center mb-2">
                    <span class="step-number me-2">Шаг {{ idx + 1 }}.</span>
                    <h3 class="h6 fw-bold mb-0">{{ step.title }}</h3>
                  </div>
                  <p class="text-secondary mb-0">{{ step.text }}</p>
                </div>
              </section>

              <recipe-comments :recipe-id="recipe.id" />
            </article>
          </div>

          <recipe-ingredients
            :ingredients="recipe.ingredients"
            :servings="recipe.servings"
            :nutrition="recipe.nutrition"
          />
        </div>
      </template>
    </div>
  </base-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import BaseLayout from '@/layouts/BaseLayout.vue'
import RecipeIngredients from '@/components/recipes/RecipeIngredients.vue'
import RecipeComments from '@/components/recipes/RecipeComments.vue'
import { useRecipesStore } from '@/stores/recipes'
import { useRecipeMeta } from '@/composables/useRecipeMeta'

const route = useRoute()
const recipesStore = useRecipesStore()
const { getCategoryLabel, resolveImageUrl } = useRecipeMeta()

const loadError = ref('')

const recipe = computed(() => recipesStore.currentRecipe)
const liked = computed(() => (recipe.value ? recipesStore.isLiked(recipe.value.id) : false))
const bookmarked = computed(() =>
  recipe.value ? recipesStore.isBookmarked(recipe.value.id) : false
)
const subscribed = computed(() =>
  recipe.value ? recipesStore.isSubscribed(recipe.value.author) : false
)

async function fetchRecipe(id) {
  loadError.value = ''
  try {
    const data = await recipesStore.loadRecipeById(id)
    if (data?.title) {
      document.title = `${data.title} - Отравись-ка`
    }
  } catch (err) {
    loadError.value = 'Рецепт не найден или сервер недоступен.'
    console.error(err)
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) fetchRecipe(newId)
  },
  { immediate: true }
)
</script>
