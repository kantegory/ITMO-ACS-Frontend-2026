<script setup>
import { computed, onScopeDispose, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { getRecipe } from '../api/recipes.js'
import RecipeActions from '../components/RecipeActions.vue'
import RecipeComments from '../components/RecipeComments.vue'
import RecipeVideo from '../components/RecipeVideo.vue'
import { useAsyncData } from '../composables/useAsyncData.js'
import { httpUrl, recipePhotoUrl } from '../recipe-fields.js'

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
})

const { data: recipe, error, loading, reload } = useAsyncData(
  signal => getRecipe(props.id, signal),
  () => props.id,
)
const photoSrc = computed(() => recipePhotoUrl(recipe.value?.photo))
const photoAlt = computed(() => {
  const description = recipe.value?.photo?.alt
  return (typeof description === 'string' && description.trim()) || recipe.value?.title
})
const photoCreditUrl = computed(() => httpUrl(recipe.value?.photo?.source))
const photoLicenseUrl = computed(() => httpUrl(recipe.value?.photo?.licenseUrl))
const heading = computed(() => {
  if (loading.value || error.value) return 'Рецепт'
  return recipe.value?.title ?? 'Рецепт не найден'
})

watchEffect(() => {
  document.title = `${heading.value} · Рецепты`
})
onScopeDispose(() => {
  document.title = 'Рецепты'
})
</script>

<template>
  <div class="recipe-page">
    <RouterLink class="back-link d-inline-block mb-3" :to="{ name: 'catalog' }">
      <span aria-hidden="true">←</span> Все рецепты
    </RouterLink>

    <article v-if="recipe">
      <header class="mb-4">
        <p class="recipe-type mb-2">{{ recipe.type }}</p>
        <h1 class="page-title mb-2">{{ heading }}</h1>
        <p class="text-body-secondary mb-3">{{ recipe.author }} · {{ recipe.difficulty }} · {{ recipe.minutes }} мин</p>
        <RecipeActions :key="recipe.id" :recipe-id="recipe.id" :author-id="recipe.userId" />
      </header>

      <div class="row align-items-start g-4">
        <figure v-if="photoSrc" class="col-md-7 mb-0">
          <img class="recipe-photo" :src="photoSrc" :alt="photoAlt">
          <figcaption v-if="photoCreditUrl && photoLicenseUrl" class="small text-body-secondary mt-2">
            <a :href="photoCreditUrl">Фото: {{ recipe.photo.author }}</a>
            · <a :href="photoLicenseUrl">{{ recipe.photo.license }}</a> · уменьшено для сайта
          </figcaption>
        </figure>

        <div :class="photoSrc ? 'col-md-5' : 'col-12'">
          <section class="surface content-panel" aria-labelledby="ingredients-title">
            <h2 id="ingredients-title" class="h4 mb-3">Ингредиенты</h2>
            <ul class="divided-list list-unstyled mb-0">
              <li v-for="({ name, amount }, index) in recipe.ingredients" :key="index">
                {{ amount ? `${name} — ${amount}` : name }}
              </li>
            </ul>
          </section>
        </div>
      </div>

      <section class="surface content-panel mt-4" aria-labelledby="steps-title">
        <h2 id="steps-title" class="h4 mb-3">Как приготовить</h2>
        <ol class="step-list mb-0">
          <li v-for="(step, index) in recipe.steps" :key="index">{{ step }}</li>
        </ol>
      </section>

      <RecipeVideo v-if="recipe.video" :video="recipe.video" :recipe-title="recipe.title" />
      <RecipeComments :recipe-id="id" />
    </article>
    <template v-else>
      <h1 class="page-title mb-3">{{ heading }}</h1>
      <p v-if="loading" class="text-body-secondary" role="status">Загрузка…</p>
      <div v-else-if="error" class="surface content-panel">
        <p class="mb-3" role="alert">Не удалось загрузить рецепт.</p>
        <button class="btn btn-outline-secondary" type="button" @click="reload">Повторить</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.recipe-page {
  max-width: 956px;
  margin-inline: auto;
  overflow-wrap: anywhere;
}

.back-link {
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.recipe-photo {
  display: block;
  width: 100%;
  max-height: 30rem;
  border-radius: .75rem;
  object-fit: cover;
}

.step-list {
  padding-left: 1.5rem;
}

.step-list li + li {
  margin-top: .75rem;
}

.step-list li::marker {
  color: var(--accent);
  font-weight: 700;
}
</style>
