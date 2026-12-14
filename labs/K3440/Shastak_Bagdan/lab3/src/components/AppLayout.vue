<template>
  <a class="skip-link visually-hidden-focusable" href="#main-content">Перейти к основному содержимому</a>
  <header class="site-header shadow-sm position-sticky top-0">
    <nav class="navbar navbar-expand-lg bg-white" aria-label="Основная навигация"><div class="container">
      <RouterLink class="navbar-brand fw-bold d-flex align-items-center gap-2" to="/"><span class="brand-mark"><svg aria-hidden="true" class="icon"><use :href="`${sprite}#briefcase-fill`" /></svg></span>JobHub</RouterLink>
      <button class="navbar-toggler" type="button" aria-controls="mainNav" :aria-expanded="menuOpen" aria-label="Открыть меню" @click="menuOpen = !menuOpen"><span class="navbar-toggler-icon" /></button>
      <div id="mainNav" class="collapse navbar-collapse" :class="{ show: menuOpen }"><ul class="navbar-nav me-auto ms-lg-4 gap-lg-1">
        <li class="nav-item"><RouterLink class="nav-link" to="/vacancies" @click="menuOpen = false">Вакансии</RouterLink></li>
        <li class="nav-item"><RouterLink class="nav-link" to="/companies" @click="menuOpen = false">Компании</RouterLink></li>
        <li class="nav-item"><RouterLink class="nav-link" to="/#how-it-works" @click="menuOpen = false">Как это работает</RouterLink></li>
      </ul><div class="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-3 mt-lg-0">
        <button class="btn btn-sm btn-outline-secondary theme-toggle" type="button" :aria-label="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'" :title="isDark ? 'Светлая тема' : 'Тёмная тема'" @click="toggleTheme"><svg aria-hidden="true" class="icon"><use :href="`${sprite}#${isDark ? 'sun-fill' : 'moon-stars-fill'}`" /></svg></button>
        <template v-if="!isAuthenticated"><RouterLink class="btn btn-outline-primary" to="/login">Войти</RouterLink><RouterLink class="btn btn-primary" to="/register">Регистрация</RouterLink></template>
        <template v-else><RouterLink class="btn btn-outline-primary" :to="user?.role === 'employer' ? '/employer' : '/account'">{{ user?.companyName || user?.firstName || 'Кабинет' }}</RouterLink><button class="btn btn-outline-secondary" @click="logout">Выйти</button></template>
      </div></div>
    </div></nav>
  </header>
  <RouterView />
  <SiteFooter />
</template>

<script setup>
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import SiteFooter from '@/components/SiteFooter.vue'
import sprite from '@/assets/sprite.svg'
const { user, isAuthenticated, logout } = useAuth()
const { isDark, toggleTheme } = useTheme()
const menuOpen = ref(false)
</script>
