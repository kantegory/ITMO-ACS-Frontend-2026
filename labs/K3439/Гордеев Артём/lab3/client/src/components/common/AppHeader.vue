<template>
  <header role="banner">
    <nav
      class="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top shadow-sm"
      role="navigation"
      aria-label="Основная навигация"
    >
      <div class="container">
        <router-link
          class="navbar-brand d-flex align-items-center"
          :to="{ name: 'catalog' }"
          aria-label="На главную Отравись-ка"
        >
          <svg class="icon fs-3 me-2 text-danger" aria-hidden="true">
            <use xlink:href="#egg-fried" />
          </svg>
          <span>Отравись-ка</span>
        </router-link>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Переключить навигацию"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarContent">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link class="nav-link" active-class="active" :to="{ name: 'catalog' }">
                <svg class="icon me-1" aria-hidden="true">
                  <use xlink:href="#journal" />
                </svg>
                <span>Каталог рецептов</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link
                class="nav-link"
                active-class="active"
                :to="{ name: 'recipe', params: { id: 1 } }"
              >
                <svg class="icon me-1" aria-hidden="true">
                  <use xlink:href="#fire" />
                </svg>
                <span>Популярный рецепт</span>
              </router-link>
            </li>
          </ul>

          <div class="d-flex align-items-center gap-2">
            <button
              id="theme-toggle"
              class="theme-toggle-btn"
              type="button"
              :aria-label="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'"
              :title="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'"
              @click="toggleTheme"
            >
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="isDark ? '#sun' : '#moon'" />
              </svg>
            </button>

            <button
              class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
              type="button"
              aria-haspopup="dialog"
              @click="handleAddClick"
            >
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#plus-circle" />
              </svg>
              <span>Добавить рецепт</span>
            </button>

            <div v-if="authStore.isAuthenticated" class="d-flex align-items-center gap-2">
              <router-link
                :to="{ name: 'profile' }"
                class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                title="Личный кабинет"
              >
                <svg class="icon" aria-hidden="true">
                  <use xlink:href="#person-circle" />
                </svg>
                <span class="user-display-name fw-medium">
                  {{ authStore.user?.name || authStore.user?.email }}
                </span>
              </router-link>
              <button
                type="button"
                class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                title="Выйти"
                aria-label="Выйти из аккаунта"
                @click="handleLogout"
              >
                <svg class="icon" aria-hidden="true">
                  <use xlink:href="#logout" />
                </svg>
                <span class="d-none d-sm-inline">Выход</span>
              </button>
            </div>

            <div v-else class="d-flex align-items-center gap-2">
              <router-link :to="{ name: 'login' }" class="btn btn-danger btn-sm">
                Вход
              </router-link>
              <router-link :to="{ name: 'register' }" class="btn btn-outline-danger btn-sm">
                Регистрация
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useRecipesStore } from '@/stores/recipes'
import { useTheme } from '@/composables/useTheme'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const recipesStore = useRecipesStore()
const { isDark, toggleTheme } = useTheme()

function handleAddClick() {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' })
    return
  }
  recipesStore.openAddModal()
}

function handleLogout() {
  authStore.logout()
  if (route.meta.requiresAuth) {
    router.push({ name: 'catalog' })
  }
}
</script>
