<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { useTheme } from "../composables/useTheme";
import AppIcon from "./AppIcon.vue";
const { user, logout } = useAuth();
const { dark, toggle } = useTheme();
const router = useRouter(),
  route = useRoute();
const expanded = ref(false);
watch(
  () => route.fullPath,
  () => {
    expanded.value = false;
  },
);
function exit() {
  logout();
  router.push("/");
}
</script>
<template>
  <header>
    <nav
      class="navbar navbar-expand-lg navbar-dark bg-dark"
      aria-label="Главное меню"
    >
      <div class="container">
        <RouterLink class="navbar-brand" to="/"
          ><AppIcon name="briefcase" class="me-1" />FinderJobs</RouterLink
        >
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="mainMenu"
          :aria-expanded="expanded"
          aria-label="Открыть меню"
          @click="expanded = !expanded"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div
          id="mainMenu"
          class="collapse navbar-collapse"
          :class="{ show: expanded }"
        >
          <div
            class="navbar-actions ms-auto d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0"
          >
            <RouterLink class="btn btn-outline-light" to="/vacancies"
              >Вакансии</RouterLink
            >
            <template v-if="user">
              <RouterLink
                class="btn btn-outline-light"
                :to="user.role === 'employer' ? '/employer' : '/profile'"
                >Личный кабинет</RouterLink
              >
              <RouterLink
                v-if="user.role === 'employer'"
                class="btn btn-outline-light"
                to="/candidates"
                >Сотрудники</RouterLink
              >
              <RouterLink class="btn btn-outline-light" to="/applications"
                >Отклики</RouterLink
              >
              <button id="logout" class="btn btn-outline-light" @click="exit">
                Выйти
              </button>
            </template>
            <template v-else>
              <RouterLink class="btn btn-outline-light" to="/login"
                >Войти</RouterLink
              >
              <RouterLink class="btn btn-primary" to="/register"
                >Регистрация</RouterLink
              >
            </template>
            <button
              class="btn btn-outline-light theme-toggle"
              :aria-pressed="dark"
              aria-label="Тёмная тема"
              :title="dark ? 'Включить светлую тему' : 'Включить тёмную тему'"
              @click="toggle"
            >
              <AppIcon :name="dark ? 'sun' : 'moon'" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>
