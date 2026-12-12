<script setup>
import { useRouter } from 'vue-router'
import { saveSession, session } from '../session.js'

const router = useRouter()

async function logout() {
  await router.replace({ name: 'catalog' })
  saveSession(null)
}
</script>

<template>
  <header id="site-header">
    <nav class="container site-nav" aria-label="Основная навигация">
      <RouterLink :to="{ name: 'catalog' }">Рецепты</RouterLink>
      <RouterLink :to="{ name: 'profile', hash: '#saved' }">Сохранённое</RouterLink>
      <RouterLink :to="{ name: 'publish' }">Добавить рецепт</RouterLink>
      <template v-if="session">
        <RouterLink :to="{ name: 'profile' }">Личный кабинет</RouterLink>
        <button class="btn btn-sm btn-outline-secondary" type="button" @click="logout">Выйти</button>
      </template>
      <template v-else>
        <RouterLink :to="{ name: 'login' }">Войти</RouterLink>
        <RouterLink :to="{ name: 'register' }">Регистрация</RouterLink>
      </template>
    </nav>
  </header>
</template>
