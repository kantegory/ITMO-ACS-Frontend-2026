<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { session } from './api.js';

const route = useRoute();
const menuOpen = ref(false);
const main = ref(null);
const accountPage = computed(() =>
  ['/login', '/register', '/profile', '/bookings'].includes(route.path),
);

const pageKey = computed(() => route.path + JSON.stringify(route.query));
watch(pageKey, async () => {
  menuOpen.value = false;
  await nextTick();
  main.value?.focus();
});
</script>

<template>
  <a class="skip-link visually-hidden-focusable" href="#main">К содержимому</a>
  <header>
    <nav
      class="navbar navbar-expand-lg site-nav"
      data-bs-theme="dark"
      aria-label="Основная навигация"
    >
      <div class="container">
        <RouterLink class="brand" to="/">
          <span class="brand-line"
            ><svg width="32" height="17.68" aria-hidden="true" focusable="false">
              <use :href="'/images/icons.svg#bat'" /></svg
            >BaT</span
          >
          <span class="brand-caption">Book a Table</span>
        </RouterLink>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="site-menu"
          :aria-expanded="menuOpen"
          aria-label="Навигация"
          @click="menuOpen = !menuOpen"
        >
          <svg class="navbar-toggler-icon" aria-hidden="true" focusable="false">
            <use :href="'/images/icons.svg#menu'" />
          </svg>
        </button>
        <div
          id="site-menu"
          class="collapse navbar-collapse justify-content-end"
          :class="{ show: menuOpen }"
        >
          <ul class="navbar-nav gap-lg-3">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/" @click="menuOpen = false">Рестораны</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink
                class="nav-link"
                :to="session ? '/profile' : '/login'"
                @click="menuOpen = false"
                >{{ session ? 'Профиль' : 'Войти' }}</RouterLink
              >
            </li>
            <li class="nav-item">
              <RouterLink class="btn btn-outline-primary" to="/bookings" @click="menuOpen = false"
                >Моя бронь</RouterLink
              >
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>
  <main
    id="main"
    ref="main"
    tabindex="-1"
    class="container"
    :class="accountPage ? 'py-5' : 'page-shell'"
  >
    <RouterView :key="pageKey" />
  </main>
  <footer id="site-footer">
    <div class="container py-4 small">
      <div class="d-flex justify-content-between flex-wrap gap-2">
        <span>BaT</span><span>Каждый день · 12:00-23:00</span>
      </div>
      <p class="muted mt-3 mb-0">Учебный сайт с API. Реальные заявки в ресторан не отправляются.</p>
    </div>
  </footer>
</template>
