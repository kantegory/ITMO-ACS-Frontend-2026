<script setup>
import { ref } from 'vue';

const iconSprite = '/img/icons.svg';

const theme = ref(localStorage.getItem('stolik-theme')
  || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

document.documentElement.dataset.bsTheme = theme.value;

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.bsTheme = theme.value;
  localStorage.setItem('stolik-theme', theme.value);
}
</script>

<template>
  <header class="site-header">
    <nav class="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-3"
      aria-label="Основная навигация">
      <RouterLink class="fw-bold" :to="{ name: 'catalog' }">Столик</RouterLink>
      <div class="d-flex flex-wrap align-items-center gap-3">
        <RouterLink class="header-link" :to="{ name: 'catalog' }">
          <svg width="16" height="16" aria-hidden="true" focusable="false">
            <use :href="iconSprite + '#restaurants'" />
          </svg>
          Рестораны
        </RouterLink>
        <RouterLink class="header-link" :to="{ name: 'profile' }">
          <svg width="16" height="16" aria-hidden="true" focusable="false">
            <use :href="iconSprite + '#person'" />
          </svg>
          Личный кабинет
        </RouterLink>
        <button type="button" class="btn btn-secondary btn-sm header-link"
          :aria-pressed="theme === 'dark'" @click="toggleTheme">
          <svg width="16" height="16" aria-hidden="true" focusable="false">
            <use :href="iconSprite + '#moon'" />
          </svg>
          Тёмная тема
        </button>
      </div>
    </nav>
  </header>
</template>
