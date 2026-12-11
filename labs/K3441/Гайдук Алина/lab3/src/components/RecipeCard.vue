<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { recipePhotoUrl } from '../recipe-fields.js'

const props = defineProps({
  recipe: {
    type: Object,
    required: true,
  },
})

const photoSrc = computed(() => recipePhotoUrl(props.recipe.photo))
</script>

<template>
  <article class="card recipe-card h-100">
    <img v-if="photoSrc" class="card-img-top recipe-card-image" :src="photoSrc" alt="">
    <div class="card-body">
      <p class="recipe-type mb-2">{{ recipe.type }}</p>
      <h3 class="h5 card-title mb-2">
        <RouterLink class="recipe-card-link stretched-link" :to="{ name: 'recipe', params: { id: recipe.id } }">
          {{ recipe.title }}
        </RouterLink>
      </h3>
      <p class="recipe-card-meta mb-0">{{ recipe.difficulty }} · {{ recipe.minutes }} мин · {{ recipe.author }}</p>
    </div>
  </article>
</template>

<style scoped>
.recipe-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: .75rem;
  color: var(--bs-body-color);
  overflow: hidden;
}

.recipe-card:hover,
.recipe-card:focus-within {
  border-color: var(--accent);
  color: var(--accent-dark);
}

.recipe-card:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.recipe-card-image {
  aspect-ratio: 16 / 9;
  width: 100%;
  object-fit: cover;
  background: #e7ece4;
}

.recipe-card-link {
  color: inherit;
  text-decoration: none;
}

.recipe-card-meta {
  color: var(--bs-secondary-color);
  font-size: .9rem;
}
</style>
