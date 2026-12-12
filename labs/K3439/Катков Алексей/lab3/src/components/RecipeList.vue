<script setup>
import { computed } from 'vue'

const props = defineProps({
  recipes: { type: Array, required: true },
  authors: { type: Array, required: true },
  likes: { type: Array, required: true },
})

const names = computed(() => new Map(props.authors.map(author => [String(author.id), author.name])))
const counts = computed(() => {
  const values = new Map()
  for (const like of props.likes) {
    const id = String(like.recipeId)
    values.set(id, (values.get(id) || 0) + 1)
  }
  return values
})
</script>

<template>
  <ul v-if="recipes.length" class="recipe-list">
    <li v-for="recipe in recipes" :key="recipe.id">
      <RouterLink :to="{ name: 'recipe', params: { id: recipe.id } }">{{ recipe.title }}</RouterLink>
      <div class="small text-body-secondary">
        {{ recipe.type }}, {{ recipe.difficulty.toLowerCase() }}, {{ recipe.minutes }} мин.
        Лайки: {{ counts.get(String(recipe.id)) || 0 }}
      </div>
      <div class="small">
        Автор:
        <RouterLink :to="{ name: 'author', params: { id: recipe.userId } }">
          {{ names.get(String(recipe.userId)) || 'Автор' }}
        </RouterLink>
      </div>
    </li>
  </ul>
  <p v-else>Рецептов нет.</p>
</template>
