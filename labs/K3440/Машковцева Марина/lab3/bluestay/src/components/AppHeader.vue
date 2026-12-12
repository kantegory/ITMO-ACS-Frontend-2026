<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import UiIcon from './UiIcon.vue'
import ThemeToggle from './ThemeToggle.vue'

const auth = useAuthStore()
const router = useRouter()
const menuOpen = ref(false)

function closeMenu() {
  menuOpen.value = false
}

function logout() {
  auth.logout()
  closeMenu()
  router.push('/')
}
</script>

<template>
  <header class="site-header">
    <nav class="navbar navbar-expand-lg" aria-label="Основная навигация">
      <div class="container">
        <RouterLink class="navbar-brand" to="/" @click="closeMenu">
          BlueStay
        </RouterLink>

        <button
          class="navbar-toggler"
          type="button"
          aria-controls="navbarMenu"
          :aria-expanded="menuOpen"
          aria-label="Меню навигации"
          @click="menuOpen = !menuOpen"
        >
          <span class="navbar-toggler-icon" aria-hidden="true"></span>
        </button>

        <div
          id="navbarMenu"
          class="collapse navbar-collapse"
          :class="{ show: menuOpen }"
        >
          <div class="navbar-nav ms-auto align-items-lg-center gap-lg-3">
            <ThemeToggle />

            <RouterLink class="nav-link" to="/" @click="closeMenu">
              <UiIcon name="home" />
              <span>Главная</span>
            </RouterLink>

            <RouterLink class="nav-link" to="/catalog" @click="closeMenu">
              <UiIcon name="search" />
              <span>Найти жильё</span>
            </RouterLink>

            <RouterLink class="nav-link" to="/profile" @click="closeMenu">
              <UiIcon name="user" />
              <span>Личный кабинет</span>
            </RouterLink>

            <button
              v-if="auth.isAuthenticated"
              type="button"
              class="btn btn-primary"
              @click="logout"
            >
              Выйти
            </button>

            <RouterLink
              v-else
              class="btn btn-primary"
              to="/login"
              @click="closeMenu"
            >
              Войти
            </RouterLink>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>
