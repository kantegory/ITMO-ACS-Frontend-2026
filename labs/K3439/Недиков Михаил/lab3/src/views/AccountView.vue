<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BookingHistory from '../components/BookingHistory.vue';
import RequestError from '../components/RequestError.vue';
import { bookingApi } from '../api/booking.js';
import { useRequest } from '../composables/useRequest.js';
import { useSession } from '../composables/useSession.js';

const route = useRoute();
const router = useRouter();
const { user, sessionError, ensureSession, forgetSession, signOut } = useSession();
const { data: bookings, pending, error, load } = useRequest(bookingApi.bookings);
const leaving = ref(false);
const logoutError = ref('');
const booked = route.query.booked === '1';

async function loadHistory() {
  const profile = await ensureSession().catch(() => undefined);
  if (router.currentRoute.value.name !== 'account' || profile === undefined) return;
  if (profile === null) {
    await router.replace({ name: 'login' });
    return;
  }

  await load();
  if (error.value?.status === 401) {
    forgetSession();
    await router.replace({ name: 'login' });
  }
}

async function logout() {
  if (leaving.value) return;
  leaving.value = true;
  logoutError.value = '';
  try {
    await signOut();
    if (router.currentRoute.value.name === 'account') await router.replace({ name: 'catalog' });
  } catch (failure) {
    logoutError.value = failure.message;
  } finally {
    leaving.value = false;
  }
}

onMounted(() => {
  if (booked) router.replace({ name: 'account' });
  loadHistory();
});
</script>

<template>
  <div class="account-page">
    <div class="account-heading">
      <div>
        <h1>Личный кабинет</h1>
        <p v-if="user" id="account-greeting">Здравствуйте, {{ user.name }}!</p>
      </div>
      <button v-if="user" class="btn btn-outline-olive" type="button" :disabled="leaving" @click="logout">Выйти</button>
    </div>
    <div v-if="booked" class="alert booking-notice" role="status">Столик забронирован.</div>
    <p class="form-message" role="alert">{{ logoutError }}</p>
    <template v-if="user">
      <div class="row g-4">
        <section class="col-lg-8" aria-labelledby="booking-history-title">
          <div class="info-panel">
            <h2 id="booking-history-title">История бронирований</h2>
            <p v-if="pending || (!bookings && !error)" role="status">Загружаем бронирования…</p>
            <RequestError v-else-if="error" :message="error.message" @retry="loadHistory" />
            <BookingHistory v-else :bookings="bookings" />
          </div>
        </section>
        <aside class="col-lg-4" aria-labelledby="profile-title">
          <div class="info-panel">
            <h2 id="profile-title">Профиль</h2>
            <dl class="profile-facts">
              <dt>Имя</dt><dd>{{ user.name }}</dd>
              <dt>Электронная почта</dt><dd>{{ user.email }}</dd>
            </dl>
          </div>
        </aside>
      </div>
    </template>
    <RequestError v-else-if="sessionError" :message="sessionError.message" @retry="loadHistory" />
    <p v-else role="status">Проверяем вход…</p>
  </div>
</template>
