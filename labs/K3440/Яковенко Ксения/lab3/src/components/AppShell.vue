<script setup>
import { useAuth } from '../composables/useAuth.js'
import { useTheme } from '../composables/useTheme.js'
import AppIcon from './AppIcon.vue'
const { user, logout } = useAuth()
const { theme, toggle } = useTheme()
</script>
<template>
  <a class="skip-link" href="#main">Перейти к содержимому</a>
  <div class="page-layout">
    <aside class="sidebar">
      <RouterLink class="brand" to="/"
        >приготовили<span class="brand-dot">.</span></RouterLink
      >
      <p class="sidebar-note">Рецепты на каждый день</p>
      <nav class="vue-nav" aria-label="Основная навигация">
        <RouterLink to="/"><AppIcon name="grid" /> Рецепты</RouterLink>
        <RouterLink to="/authors"><AppIcon name="user" /> Кулинары</RouterLink>
        <RouterLink to="/profile"
          ><AppIcon name="bookmark" /> Мой профиль</RouterLink
        >
      </nav>
      <div class="sidebar-bottom">
        <template v-if="user"
          ><p>{{ user.name }}</p>
          <button class="plain-button" @click="logout">Выйти</button></template
        >
        <template v-else
          ><RouterLink to="/login">Войти</RouterLink> ·
          <RouterLink to="/register">Регистрация</RouterLink></template
        >
        <button class="plain-button theme-control" @click="toggle">
          {{ theme === 'dark' ? 'Светлая тема' : 'Тёмная тема' }}
        </button>
      </div>
    </aside>
    <main id="main" class="main-content" tabindex="-1">
      <slot />
      <footer class="vue-footer">Приготовили · домашняя кухня</footer>
    </main>
  </div>
</template>
