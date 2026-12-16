<script setup>
import {computed} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {currentUser, signOut} from '../composables/useAuth';
import {themePreference} from '../composables/useTheme';
import {catalogSearch} from '../composables/useCatalogSearch';

const router = useRouter();
const route = useRoute();
const isCatalog = computed(() => route.path === '/');
const isAuthPage = computed(() => route.path === '/login' || route.path === '/register');
const isCabinet = computed(() => route.path === '/cabinet');
const isProperty = computed(() => route.path.startsWith('/properties/'));

function logout() {
  signOut();
  router.push('/');
}
</script>

<template>
  <header class="topbar">
    <div class="container topbar-inner">
      <RouterLink class="brand" to="/">Аренда жилья</RouterLink>
      <form v-if="isCatalog" class="header-search" role="search" aria-label="Поиск объявлений"
            @submit.prevent="router.push('/')">
        <label class="visually-hidden" for="search-query">Поиск по названию объекта</label>
        <input id="search-query" v-model="catalogSearch" class="form-control" type="search"
               placeholder="Поиск по названию...">
      </form>
      <nav aria-label="Основная навигация">
        <template v-if="!isAuthPage">
          <RouterLink v-if="isCabinet" class="btn btn-outline-primary btn-sm" to="/">На главную</RouterLink>
          <RouterLink v-if="currentUser && isCatalog" to="/cabinet">Личный кабинет</RouterLink>
          <RouterLink v-if="currentUser && isProperty" to="/cabinet">Кабинет</RouterLink>
          <button v-if="currentUser" class="btn btn-outline-danger btn-sm" type="button" @click="logout">Выйти</button>
          <template v-else>
            <RouterLink class="btn btn-outline-primary btn-sm" to="/login">Вход</RouterLink>
            <RouterLink class="btn btn-primary btn-sm registration-link" to="/register">Регистрация</RouterLink>
          </template>
        </template>
        <label class="theme-label" for="theme-choice">Тема</label>
        <select id="theme-choice" v-model="themePreference" class="form-select form-select-sm theme-choice">
          <option value="system">Как в системе</option>
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
        </select>
      </nav>
    </div>
  </header>
</template>
