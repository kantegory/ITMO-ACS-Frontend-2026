<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '../composables/useApi.js';
import { useSession } from '../composables/useSession.js';

const router = useRouter();
const { get } = useApi();
const { session, signOut } = useSession();
const bookings = ref([]);
const loading = ref(true);
const error = ref('');
const controller = new AbortController();

onMounted(async () => {
  if (!session.value) return;

  try {
    bookings.value = await get('/bookings', {}, controller.signal);
  } catch (requestError) {
    if (!controller.signal.aborted && requestError.response?.status !== 401) {
      error.value = 'Не удалось загрузить историю.';
    }
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
});

onUnmounted(() => controller.abort());

function logout() {
  signOut();
  router.push({ name: 'login' });
}
</script>

<template>
  <h1 class="mb-4">Личный кабинет</h1>
  <div v-if="!session">
    <p>Войдите, чтобы просмотреть бронирования.</p>
    <RouterLink class="btn btn-primary me-2" :to="{ name: 'login' }">Войти</RouterLink>
    <RouterLink :to="{ name: 'register' }">Зарегистрироваться</RouterLink>
  </div>
  <template v-else>
    <section class="d-flex flex-wrap gap-3 justify-content-between align-items-start bg-body border rounded-3 p-3 mb-4">
      <div>
        <h2 class="h4 mb-1">{{ session.user.name }}</h2>
        <p class="text-body-secondary mb-0">{{ session.user.email }}</p>
      </div>
      <button type="button" class="btn btn-secondary" @click="logout">Выйти</button>
    </section>

    <section>
      <h2 class="h4">История бронирований</h2>
      <p v-if="loading" role="status">Загрузка истории…</p>
      <p v-else-if="error" role="alert">{{ error }}</p>
      <p v-else-if="!bookings.length" class="text-body-secondary">
        Бронирований пока нет. <RouterLink :to="{ name: 'catalog' }">Выбрать ресторан</RouterLink>
      </p>
      <ul v-else class="list-group">
        <li v-for="booking in bookings" :key="booking.id" class="list-group-item">
          {{ booking.restaurantName }} ·
          {{ new Date(booking.date + 'T00:00').toLocaleDateString('ru-RU') }}
          в {{ booking.time }} · Гостей: {{ booking.guests }}
        </li>
      </ul>
    </section>
  </template>
</template>
