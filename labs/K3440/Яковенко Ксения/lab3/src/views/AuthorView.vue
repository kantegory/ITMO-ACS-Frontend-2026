<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRecipes } from '../composables/useRecipes.js'
import AuthorCard from '../components/AuthorCard.vue'
import RecipeCard from '../components/RecipeCard.vue'
const route = useRoute(),
  { profile, recipes } = useRecipes()
const author = computed(() => profile(route.params.id))
const own = computed(() =>
  recipes.value.filter(
    (item) => String(item.authorId) === String(route.params.id),
  ),
)
</script>
<template>
  <template v-if="author"
    ><h1>Блог кулинара</h1>
    <AuthorCard :author="author" />
    <section v-if="author.posts?.length">
      <h2>Заметки</h2>
      <article v-for="post in author.posts" :key="post.title" class="blog-note">
        <h3>{{ post.title }}</h3>
        <p>{{ post.text }}</p>
      </article>
    </section>
    <h2>Рецепты автора · {{ own.length }}</h2>
    <RecipeCard v-for="recipe in own" :key="recipe.id" :recipe="recipe" />
    <p v-if="!own.length">Пока нет опубликованных рецептов.</p></template
  ><template v-else
    ><h1>Кулинар не найден</h1>
    <RouterLink to="/authors">Все кулинары</RouterLink></template
  >
</template>
