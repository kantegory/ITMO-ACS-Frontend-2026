<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <h1 class="page-title mb-3">Страница не найдена</h1>
  <RouterLink :to="{ name: 'catalog' }">Вернуться в каталог</RouterLink>
</template>
