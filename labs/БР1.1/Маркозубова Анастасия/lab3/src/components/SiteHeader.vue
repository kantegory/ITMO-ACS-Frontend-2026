<script setup>
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { useTheme } from "../composables/useTheme";
const { user, logout } = useAuth();
const { dark, toggle } = useTheme();
const router = useRouter();
function exit() {
  logout();
  router.push("/");
}
</script>
<template>
  <header>
    <div class="container header">
      <RouterLink class="brand" to="/">Finder<span>Jobs</span></RouterLink>
      <nav aria-label="Главное меню">
        <RouterLink to="/vacancies">Вакансии</RouterLink>
        <template v-if="user">
          <RouterLink :to="user.role === 'employer' ? '/employer' : '/profile'"
            >Личный кабинет</RouterLink
          >
          <RouterLink v-if="user.role === 'employer'" to="/candidates"
            >Сотрудники</RouterLink
          >
          <RouterLink to="/applications">Отклики</RouterLink>
          <button id="logout" class="secondary" @click="exit">Выйти</button>
        </template>
        <template v-else
          ><RouterLink to="/login">Войти</RouterLink
          ><RouterLink to="/register">Регистрация</RouterLink></template
        >
        <button
          class="secondary theme-button"
          :aria-pressed="dark"
          aria-label="Тёмная тема"
          @click="toggle"
        >
          {{ dark ? "Светлая тема" : "Тёмная тема" }}
        </button>
      </nav>
    </div>
  </header>
</template>
