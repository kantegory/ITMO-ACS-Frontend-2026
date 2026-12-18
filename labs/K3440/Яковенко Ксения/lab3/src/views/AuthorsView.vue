<script setup>
import { useRecipes } from '../composables/useRecipes.js'
import AuthorCard from '../components/AuthorCard.vue'
const { profiles } = useRecipes()
</script>
<template>
  <p class="eyebrow">Люди и их кухня</p>
  <h1>Кулинары</h1>
  <p>Подписывайтесь на авторов и заглядывайте в их блоги.</p>
  <div class="author-grid">
    <AuthorCard v-for="author in profiles" :key="author.id" :author="author" />
  </div>
</template>
