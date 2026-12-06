<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';

const router = useRouter();
const { loading, error, errorElement, run } = useRequest();
const user = ref(null);
function load() {
  return run(async () => {
    user.value = await api.me();
  });
}
function logout() {
  api.logout();
  router.push('/login');
}
onMounted(load);
</script>

<template>
  <div class="page-heading mb-4">
    <h1>Мой профиль</h1>
  </div>
  <p v-if="loading" class="text-muted" role="status">Загружаем профиль...</p>
  <p v-if="error" ref="errorElement" class="text-danger" role="alert" tabindex="-1">{{ error }}</p>
  <button
    v-if="error"
    class="btn btn-outline-primary mb-4"
    type="button"
    :disabled="loading"
    @click="load"
  >
    Повторить загрузку
  </button>
  <div v-if="user && !loading && !error" class="row g-4">
    <section class="col-lg-8" aria-labelledby="profile-title">
      <div class="panel p-4 h-100">
        <h2 id="profile-title">Личные данные</h2>
        <dl class="row gy-3 my-4">
          <dt class="col-sm-4">Имя и фамилия</dt>
          <dd class="col-sm-8 text-break">{{ user.full_name }}</dd>
          <dt class="col-sm-4">Электронная почта</dt>
          <dd class="col-sm-8 text-break">{{ user.email }}</dd>
          <dt class="col-sm-4">Телефон</dt>
          <dd class="col-sm-8 text-break">{{ user.phone || 'Не указан' }}</dd>
        </dl>
        <RouterLink class="btn btn-primary me-2" to="/bookings">Мои бронирования</RouterLink>
        <button class="btn btn-outline-primary" type="button" @click="logout">
          Выйти из аккаунта
        </button>
      </div>
    </section>
  </div>
</template>
