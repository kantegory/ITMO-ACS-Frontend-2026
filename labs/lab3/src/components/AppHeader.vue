<script setup>
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
const router = useRouter();
const { user, isAuthenticated, signOut } = useAuth();
function logout() {
  signOut();
  router.push("/");
}
</script>

<template>
  <nav
    class="navbar navbar-expand-lg bg-white border-bottom sticky-top"
    aria-label="Основная навигация"
  >
    <div class="container py-2">
      <RouterLink class="brand navbar-brand" to="/"
        ><span class="brand-mark">C</span> careerly</RouterLink
      >
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#main-nav"
        aria-label="Открыть меню"
      >
        <span class="navbar-toggler-icon" />
      </button>
      <div id="main-nav" class="collapse navbar-collapse">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/">Вакансии</RouterLink>
          </li>
          <li
            v-if="isAuthenticated && user?.role === 'applicant'"
            class="nav-item"
          >
            <RouterLink class="nav-link" to="/profile">Мой профиль</RouterLink>
          </li>
          <li
            v-if="isAuthenticated && user?.role === 'employer'"
            class="nav-item"
          >
            <RouterLink class="nav-link" to="/employer"
              >Работодатель</RouterLink
            >
          </li>
          <template v-if="!isAuthenticated"
            ><li class="nav-item">
              <RouterLink class="btn btn-outline-primary px-4" to="/login"
                >Войти</RouterLink
              >
            </li>
            <li class="nav-item">
              <RouterLink class="btn btn-primary px-4" to="/register"
                >Создать аккаунт</RouterLink
              >
            </li></template
          >
          <li v-else class="nav-item d-flex align-items-center gap-2">
            <span class="small text-secondary">{{ user?.name }}</span><button
              class="btn btn-outline-secondary btn-sm"
              @click="logout"
            >
              Выйти
            </button>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>
