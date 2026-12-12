<script setup>
import AppIcon from './AppIcon.vue';
import SiteBrand from './SiteBrand.vue';
import { useSession } from '../composables/useSession.js';
import { catalogLink } from '../navigation.js';

const { user, sessionError } = useSession();
</script>

<template>
  <header class="site-header">
    <div class="container site-shell header-inner">
      <SiteBrand />
      <nav class="main-nav" aria-label="Основная навигация">
        <RouterLink class="nav-catalog" :to="catalogLink">Рестораны</RouterLink>
        <RouterLink v-if="user" class="btn btn-olive nav-account" :to="{ name: 'account' }">
          <AppIcon name="user" /><span>Кабинет</span>
        </RouterLink>
        <div v-else-if="user === null || sessionError" class="nav-guest">
          <RouterLink class="nav-login" :to="{ name: 'login' }"><AppIcon name="user" /><span>Войти</span></RouterLink>
          <RouterLink class="btn btn-olive nav-register" :to="{ name: 'register' }">Регистрация</RouterLink>
        </div>
      </nav>
    </div>
  </header>
</template>
