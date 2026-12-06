<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import SelectField from '../components/SelectField.vue';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';
import { formatDate, formatTime } from '../visit.js';
import Modal from '../components/Modal.vue';

const { loading, error, errorElement, run } = useRequest();
const bookings = ref([]);
const restaurants = ref([]);
const tables = ref([]);
const status = ref('upcoming');
const filter = ref(null);
const pendingBooking = ref(null);
const feedback = ref('');
const statusNames = {
  pending: 'Ожидает подтверждения',
  confirmed: 'Подтверждено',
  cancelled: 'Отменено',
  completed: 'Завершено',
};
const visible = computed(() =>
  bookings.value
    .filter((booking) => {
      if (status.value === 'cancelled') return booking.status === 'cancelled';
      if (status.value === 'upcoming')
        return (
          ['confirmed', 'pending'].includes(booking.status) &&
          new Date(booking.start_time) >= new Date()
        );
      return true;
    })
    .map((booking) => ({
      ...booking,
      restaurantName:
        restaurants.value.find((item) => item.id === booking.restaurant_id)?.name ||
        'Ресторан недоступен',
      tableNumber: tables.value.find((item) => item.id === booking.table_id)?.table_number,
    })),
);
function load() {
  return run(async () => {
    bookings.value = await api.bookings();
    restaurants.value = bookings.value.length ? await api.restaurants() : [];
    tables.value = [];
    for (const restaurant of restaurants.value) {
      if (bookings.value.some((booking) => booking.restaurant_id === restaurant.id))
        tables.value.push(...(await api.tables(restaurant.id)));
    }
  });
}
function askCancel(booking) {
  feedback.value = '';
  pendingBooking.value = booking;
}
async function cancel(close) {
  const success = await run(async () => {
    const booking = bookings.value.find((item) => item.id === pendingBooking.value.id);
    await api.cancelBooking(booking.id);
    booking.status = 'cancelled';
  });
  if (success) feedback.value = 'Бронирование отменено. Оно сохранено в истории.';
  close();
}
async function closeCancel() {
  pendingBooking.value = null;
  await nextTick();
  if (error.value) errorElement.value?.focus();
  else if (feedback.value) filter.value?.focus();
}
onMounted(load);
</script>

<template>
  <div class="page-heading d-flex justify-content-between align-items-start gap-3 flex-wrap mb-4">
    <div>
      <h1>Мои бронирования</h1>
    </div>
    <div class="d-flex gap-3 flex-wrap">
      <RouterLink class="btn btn-outline-primary" to="/profile">Мой профиль</RouterLink
      ><RouterLink class="btn btn-outline-primary" to="/">Найти ресторан</RouterLink>
    </div>
  </div>
  <p v-if="loading" class="text-muted" role="status">Загружаем бронирования...</p>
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
  <section aria-label="Список бронирований" :aria-busy="loading">
    <div class="row mb-4">
      <div class="col-sm-6 col-lg-4">
        <label class="form-label" for="booking-status">Статус бронирования</label>
        <SelectField>
          <select
            id="booking-status"
            ref="filter"
            v-model="status"
            class="form-select"
            :disabled="loading"
            @change="feedback = ''"
          >
            <option value="all">Все бронирования</option>
            <option value="upcoming">Предстоящие</option>
            <option value="cancelled">Отмененные</option>
          </select>
        </SelectField>
      </div>
    </div>
    <p class="text-muted" role="status">
      {{ feedback || (!loading && !error ? `Бронирований: ${visible.length}` : '') }}
    </p>
    <div v-if="!error" class="row g-4">
      <div v-for="booking in visible" :key="booking.id" class="col-lg-6">
        <article class="card h-100">
          <div class="card-body p-4 d-flex flex-column">
            <h2 class="h4 text-break">{{ booking.restaurantName }}</h2>
            <p class="text-muted">{{ statusNames[booking.status] || 'Статус не указан' }}</p>
            <dl class="row gy-2">
              <dt class="col-5">Дата</dt>
              <dd class="col-7">{{ formatDate(booking.start_time) }}</dd>
              <dt class="col-5">Время</dt>
              <dd class="col-7">
                {{ formatTime(booking.start_time) }} - {{ formatTime(booking.end_time) }}
              </dd>
              <dt class="col-5">Столик</dt>
              <dd class="col-7 text-break">
                {{ booking.tableNumber ? `№ ${booking.tableNumber}` : 'Столик недоступен' }}
              </dd>
              <dt class="col-5">Гостей</dt>
              <dd class="col-7">{{ booking.guests_count }}</dd>
            </dl>
            <div class="d-flex gap-3 flex-wrap mt-auto">
              <RouterLink
                class="btn btn-outline-primary"
                :to="{ path: '/restaurant', query: { restaurant: booking.restaurant_id } }"
                :aria-label="`О ресторане ${booking.restaurantName}`"
                >О ресторане</RouterLink
              >
              <button
                v-if="['confirmed', 'pending'].includes(booking.status)"
                class="btn btn-outline-primary"
                type="button"
                :disabled="loading"
                :aria-label="`Отменить бронь: ${booking.restaurantName}, ${formatDate(booking.start_time)}, ${formatTime(booking.start_time)}`"
                @click="askCancel(booking)"
              >
                Отменить бронь
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
    <div v-if="!loading && !error && !visible.length" class="panel p-4 text-center">
      <h2>Бронирований нет</h2>
      <RouterLink class="btn btn-primary" to="/">Выбрать ресторан</RouterLink>
    </div>
  </section>
  <Modal
    v-if="pendingBooking"
    title="Отменить бронирование?"
    description="Бронь останется в истории со статусом «Отменено»."
    :busy="loading"
    @close="closeCancel"
  >
    <template #footer="{ close }">
      <button
        class="btn btn-outline-primary"
        type="button"
        @click="close"
        :disabled="loading"
      >
        Оставить бронь
      </button>
      <button class="btn btn-primary" type="button" :disabled="loading" @click="cancel(close)">
        {{ loading ? 'Отменяем...' : 'Да, отменить' }}
      </button>
    </template>
  </Modal>
</template>
