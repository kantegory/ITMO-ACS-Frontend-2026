<script setup>
import { RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

const { user } = useAuth()
</script>

<template>
  <header class="site-header">
    <nav class="container site-nav" aria-label="Основная навигация">
      <RouterLink class="site-brand" :to="{ name: 'catalog' }">Рецепты</RouterLink>
      <RouterLink v-if="user" class="btn btn-outline-success" :to="{ name: 'profile' }">Личный кабинет</RouterLink>
      <RouterLink v-else class="btn btn-outline-success" :to="{ name: 'login' }">Войти</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  background: #fff;
  border-bottom: 1px solid #dde4db;
}

.site-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 4.25rem;
  padding-block: .75rem;
}

.site-brand {
  color: var(--accent);
  font-size: 1.25rem;
  font-weight: 750;
  text-decoration: none;
}
</style>
