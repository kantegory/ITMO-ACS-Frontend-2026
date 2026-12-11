<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { recipePhotoUrl } from '../recipe-fields.js'

const props = defineProps({
  recipes: {
    type: Array,
    required: true,
  },
})

const entries = computed(() => props.recipes.map(recipe => ({
  recipe,
  photo: recipePhotoUrl(recipe.photo),
})))
</script>

<template>
  <ul class="profile-recipes list-unstyled mb-0">
    <li v-for="{ recipe, photo } in entries" :key="recipe.id" class="profile-recipe position-relative">
      <img v-if="photo" class="profile-recipe-image" :src="photo" alt="" width="68" height="56">
      <div>
        <RouterLink class="profile-recipe-title stretched-link" :to="{ name: 'recipe', params: { id: recipe.id } }">
          {{ recipe.title }}
        </RouterLink>
        <span class="text-body-secondary small d-block">{{ recipe.type }} · {{ recipe.minutes }} мин</span>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.profile-recipes li + li {
  border-top: 1px solid var(--line);
}

.profile-recipe {
  display: flex;
  align-items: center;
  gap: .75rem;
  padding: .625rem 0;
  overflow-wrap: anywhere;
}

.profile-recipe-image {
  flex: none;
  object-fit: cover;
  border-radius: .375rem;
}

.profile-recipe-title {
  color: inherit;
  font-weight: 650;
  text-decoration: none;
}

.profile-recipe:hover .profile-recipe-title,
.profile-recipe-title:focus-visible {
  text-decoration: underline;
}
</style>
