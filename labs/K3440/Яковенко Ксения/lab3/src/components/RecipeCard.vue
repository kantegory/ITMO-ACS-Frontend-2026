<script setup>
import { useRecipes } from '../composables/useRecipes.js'
import { difficulties } from '../lib/recipes.js'
import ActionButton from './ActionButton.vue'
defineProps({ recipe: { type: Object, required: true } })
const { profile } = useRecipes()
</script>
<template>
  <article class="vue-recipe-card">
    <RouterLink :to="`/recipes/${recipe.id}`" tabindex="-1" aria-hidden="true"
      ><img
        v-if="recipe.photoData || recipe.image"
        :src="recipe.photoData || `/assets/images/${recipe.image}`"
        alt=""
        loading="lazy"
      /><span v-else class="photo-placeholder">Без фото</span></RouterLink
    >
    <div>
      <p class="eyebrow">
        {{ recipe.minutes }} мин ·
        {{ difficulties[recipe.difficulty] || recipe.difficulty }}
      </p>
      <h2>
        <RouterLink :to="`/recipes/${recipe.id}`">{{
          recipe.title
        }}</RouterLink>
      </h2>
      <p>{{ recipe.description }}</p>
      <RouterLink :to="`/authors/${recipe.authorId}`">{{
        profile(recipe.authorId)?.name || 'Кулинар'
      }}</RouterLink>
    </div>
    <ActionButton kind="saved" :id="recipe.id" />
  </article>
</template>
