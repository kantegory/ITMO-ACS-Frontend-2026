<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import SvgIcon from './SvgIcon.vue';
import ThemeToggle from './ThemeToggle.vue';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const open = ref(false);

watch(() => route.fullPath, () => { open.value = false; });

function logout() {
  auth.logout();
  router.push({ name: 'search' });
}
</script>

<template>
  <header>
    <nav class="navbar navbar-expand-md border-bottom" aria-label="Основная навигация">
      <div class="container">
        <RouterLink class="navbar-brand fw-bold d-flex align-items-center gap-2" :to="{ name: 'search' }">
          <SvgIcon name="logo" />TableBook
        </RouterLink>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="nav"
          :aria-expanded="open"
          aria-label="Открыть меню"
          @click="open = !open"
        >
          <span class="navbar-toggler-icon" />
        </button>
        <div id="nav" class="collapse navbar-collapse" :class="{ show: open }">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="" exact-active-class="active" :to="{ name: 'search' }">Рестораны</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" :to="{ name: 'bookings' }">Мои брони</RouterLink>
            </li>
          </ul>
          <div class="d-flex align-items-center gap-2">
            <ThemeToggle />
            <template v-if="auth.isAuthenticated">
              <RouterLink class="btn btn-outline-secondary" :to="{ name: 'profile' }">
                <SvgIcon name="user" /> {{ auth.displayName }}
              </RouterLink>
              <button class="btn btn-link text-secondary" type="button" @click="logout">
                <SvgIcon name="logout" label="Выйти" />
              </button>
            </template>
            <template v-else>
              <RouterLink class="btn btn-outline-secondary" :to="{ name: 'register' }">Регистрация</RouterLink>
              <RouterLink class="btn btn-accent" :to="{ name: 'login' }">Войти</RouterLink>
            </template>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.nav-link.router-link-active {
  color: var(--bs-navbar-active-color);
}
</style>
