<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import BookingDialog from '../components/BookingDialog.vue';
import { useApi } from '../composables/useApi.js';
import { useSession } from '../composables/useSession.js';

const props = defineProps({ id: { type: String, required: true } });
const router = useRouter();
const { get } = useApi();
const { session } = useSession();
const restaurant = ref(null);
const booking = ref(null);
const loading = ref(true);
const error = ref('');
const controller = new AbortController();
const login = { name: 'login', query: { restaurant: props.id } };

onMounted(async () => {
  try {
    restaurant.value = await get('/restaurants/' + encodeURIComponent(props.id), {}, controller.signal);
  } catch (requestError) {
    if (controller.signal.aborted) return;
    error.value = requestError.response?.status === 404
      ? 'Ресторан не найден.'
      : 'Не удалось загрузить ресторан.';
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
});

onUnmounted(() => controller.abort());
</script>

<template>
  <RouterLink class="d-inline-block mb-3" :to="{ name: 'catalog' }">← Все рестораны</RouterLink>
  <p v-if="loading" role="status">Загрузка ресторана…</p>
  <p v-else-if="error" role="alert">{{ error }}</p>
  <template v-else>
    <div class="row g-4 align-items-center">
      <div class="col-md-6">
        <img class="img-fluid rounded" :src="'/' + restaurant.photo" :alt="restaurant.alt">
      </div>
      <div class="col-md-6">
        <h1>{{ restaurant.name }}</h1>
        <p class="text-body-secondary">{{ restaurant.cuisine }} · {{ restaurant.district }}</p>
        <p>{{ restaurant.description }}</p>
        <p class="mb-2">{{ restaurant.address }}</p>
        <p class="mb-2">Ежедневно с 12:00 до 22:00</p>
        <p>Средний чек {{ restaurant.price.toLocaleString('ru-RU') }} ₽</p>
        <button v-if="session" type="button" class="btn btn-primary" @click="booking.open()">
          Забронировать столик
        </button>
        <RouterLink v-else class="btn btn-primary" :to="login">Войти для бронирования</RouterLink>
      </div>
    </div>

    <div class="row g-4 mt-2">
      <section class="col-md-6">
        <h2 class="h4">Меню</h2>
        <ul class="list-group">
          <li v-for="[dish, price] in restaurant.menu" :key="dish"
            class="list-group-item d-flex justify-content-between gap-3">
            <span>{{ dish }}</span>
            <span class="text-nowrap">{{ price.toLocaleString('ru-RU') }} ₽</span>
          </li>
        </ul>
      </section>
      <section class="col-md-6">
        <h2 class="h4">Отзывы</h2>
        <blockquote class="bg-body border rounded-3 p-3 mb-0">«{{ restaurant.review }}»</blockquote>
      </section>
    </div>

    <BookingDialog v-if="session" ref="booking" :restaurant-id="restaurant.id"
      @booked="router.push({ name: 'profile' })" @login-required="router.push(login)" />
  </template>
</template>
