<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';
import { photo, imageFallback, validateVisit, visitPayload } from '../visit.js';
import Modal from '../components/Modal.vue';

const route = useRoute();
const id = String(route.query.restaurant || route.query.id || '');
const visit = {
  date: String(route.query.date || ''),
  start: String(route.query.start || ''),
  end: String(route.query.end || ''),
  guests: Number(route.query.guests),
};
const { loading, error, errorElement, run } = useRequest();
const restaurant = ref(null);
const table = ref(null);
const user = ref(null);
const invalid = ref(false);
const booked = ref(false);
const showSuccess = ref(false);
const tableLink = id ? { path: '/tables', query: { restaurant: id, ...visit } } : { path: '/' };
const details = computed(() =>
  restaurant.value && table.value
    ? `${restaurant.value.name} · столик № ${table.value.table_number} · ${visit.date}, ${visit.start}-${visit.end}`
    : '',
);
function load() {
  return run(async () => {
    const problem = validateVisit(visit);
    invalid.value = Boolean(problem || !id || !route.query.table);
    if (invalid.value) throw new Error(problem || 'Сначала выберите столик.');
    const [details, selectedTable, profile] = await Promise.all([
      api.restaurant(id), api.table(id, route.query.table), api.me(),
    ]);
    restaurant.value = details;
    table.value = selectedTable;
    if (!table.value || visit.guests > table.value.seats_count) {
      invalid.value = true;
      throw new Error('Выберите столик для указанного числа гостей.');
    }
    user.value = profile;
  });
}
async function book() {
  if (booked.value) return;
  const saved = await run(async () => {
    const problem = validateVisit(visit);
    if (problem) throw new Error(problem);
    await api.createBooking({ ...visitPayload(visit, id), table_id: table.value.id });
  });
  if (saved) {
    booked.value = true;
    showSuccess.value = true;
  }
}
async function closeSuccess() {
  showSuccess.value = false;
  await nextTick();
  document.querySelector('#change-table')?.focus();
}
onMounted(load);
</script>

<template>
  <p v-if="loading && !user" class="my-4" role="status">Загружаем параметры брони...</p>
  <p v-if="error" ref="errorElement" class="my-4 text-danger" role="alert" tabindex="-1">
    {{ error }}
  </p>
  <button
    v-if="error && !invalid && !user"
    class="btn btn-outline-primary mb-4"
    type="button"
    :disabled="loading"
    @click="load"
  >
    Повторить
  </button>
  <div class="page-heading">
    <h1>Подтверждение брони</h1>
    <p>Проверьте данные профиля и параметры бронирования.</p>
  </div>
  <div v-if="invalid" class="panel p-4">
    <h2>Сначала выберите столик</h2>
    <p>Для бронирования нужны дата, время и количество гостей.</p>
    <RouterLink class="btn btn-primary" :to="tableLink">Выбрать столик</RouterLink>
  </div>
  <div v-if="user && table && !invalid" id="booking-content">
    <section>
      <h2 class="h3 mb-4">Ваши данные</h2>
      <dl class="row gy-3 mb-0">
        <dt class="col-sm-4">Имя</dt>
        <dd class="col-sm-8 text-break">{{ user.full_name }}</dd>
        <dt class="col-sm-4">Почта</dt>
        <dd class="col-sm-8 text-break">{{ user.email }}</dd>
        <dt class="col-sm-4">Телефон</dt>
        <dd class="col-sm-8">{{ user.phone || 'Не указан' }}</dd>
      </dl>
    </section>
    <aside>
      <div class="card booking-summary">
        <img
          :src="photo(restaurant.photos?.[0])"
          class="card-img-top"
          :alt="`Интерьер ${restaurant.name}`"
          @error="imageFallback"
        />
        <div class="card-body">
          <p class="eyebrow">{{ restaurant.name }}</p>
          <h2>Столик № {{ table.table_number }}</h2>
          <dl class="row small gy-3 mb-4">
            <dt class="col-5">Дата</dt>
            <dd class="col-7">{{ visit.date }}</dd>
            <dt class="col-5">Время</dt>
            <dd class="col-7">{{ visit.start }} - {{ visit.end }}</dd>
            <dt class="col-5">Гости</dt>
            <dd class="col-7">{{ visit.guests }}</dd>
          </dl>
          <button
            class="btn btn-primary mb-2"
            type="button"
            @click="book"
            :disabled="loading || booked"
          >
            {{ booked ? 'Бронь сохранена' : loading ? 'Сохраняем бронь...' : 'Забронировать' }}
          </button>
          <RouterLink id="change-table" class="btn btn-outline-primary" :to="tableLink"
            >Изменить столик</RouterLink
          >
        </div>
      </div>
    </aside>
  </div>
  <Modal v-if="showSuccess" title="Бронь сохранена" :description="details" @close="closeSuccess">
    <template #footer
      ><RouterLink class="btn btn-primary" to="/bookings">Мои бронирования</RouterLink></template
    >
  </Modal>
</template>
