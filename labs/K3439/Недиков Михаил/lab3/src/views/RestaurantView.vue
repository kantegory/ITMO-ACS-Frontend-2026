<script setup>
import { nextTick, onMounted, useTemplateRef } from 'vue';
import { useRoute } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import BookingDialog from '../components/BookingDialog.vue';
import RequestError from '../components/RequestError.vue';
import { bookingApi } from '../api/booking.js';
import { useRequest } from '../composables/useRequest.js';
import { formatMoney, formatTime, photoSource } from '../format.js';
import { catalogLink } from '../navigation.js';

const props = defineProps({ id: { type: String, required: true } });
const route = useRoute();
const dialog = useTemplateRef('booking');
const trigger = useTemplateRef('trigger');
const { data: restaurant, error, load } = useRequest(signal => bookingApi.restaurant(props.id, signal));

async function loadRestaurant() {
  await load();
  if (!restaurant.value) return;
  document.title = restaurant.value.name + ' · За столом';
  await nextTick();
  if (route.query.book === '1') dialog.value?.open();
  else if (route.hash) document.getElementById(route.hash.slice(1))?.scrollIntoView();
}

onMounted(loadRestaurant);
</script>

<template>
  <div class="detail-page">
    <RouterLink class="text-link back-link" :to="catalogLink"><AppIcon name="left" /> К ресторанам</RouterLink>
    <div v-if="error?.status === 404" class="empty-state">
      <h1>Ресторан не найден</h1>
      <p>Выберите ресторан из каталога, чтобы посмотреть меню и забронировать столик.</p>
      <RouterLink class="btn btn-olive" :to="catalogLink">Открыть каталог</RouterLink>
    </div>
    <template v-else-if="error">
      <h1>Страница ресторана</h1>
      <RequestError :message="error.message" @retry="loadRestaurant" />
    </template>
    <p v-else-if="!restaurant" role="status">Загружаем ресторан…</p>
    <article v-else aria-labelledby="detail-name">
      <div class="detail-heading">
        <div>
          <p class="eyebrow">{{ restaurant.cuisineName }}</p>
          <h1 id="detail-name">{{ restaurant.name }}</h1>
          <p class="address-line"><AppIcon name="pin" /> {{ restaurant.address }}</p>
        </div>
        <button ref="trigger" class="btn btn-olive" type="button" aria-haspopup="dialog" @click="dialog.open()">
          Забронировать столик <AppIcon name="right" />
        </button>
      </div>
      <section id="photos" class="photo-grid" aria-label="Фотографии ресторана">
        <img v-for="photo in restaurant.photos" :key="photo.file" :src="photoSource(photo.file)" :alt="photo.alt">
      </section>
      <nav class="subnav" aria-label="Разделы ресторана">
        <a href="#about">О ресторане</a>
        <a href="#photos">Фото</a>
        <a href="#menu">Меню</a>
        <a href="#reviews">Отзывы</a>
      </nav>
      <div class="row g-4">
        <div class="col-lg-8">
          <section id="about" class="detail-section" aria-labelledby="about-title">
            <h2 id="about-title">О ресторане</h2>
            <p>{{ restaurant.description }}</p>
          </section>
          <section id="menu" class="detail-section" aria-labelledby="menu-title">
            <h2 id="menu-title">Меню</h2>
            <ul class="list-unstyled menu-list" role="list">
              <li v-for="dish in restaurant.menu" :key="dish.name">
                <span>{{ dish.name }}</span><strong class="price-tag">{{ formatMoney(dish.price) }}</strong>
              </li>
            </ul>
          </section>
          <section id="reviews" class="detail-section" aria-labelledby="reviews-title">
            <h2 id="reviews-title">Отзывы</h2>
            <div class="review-list">
              <figure v-for="review in restaurant.reviews" :key="review.name">
                <blockquote class="blockquote"><p>{{ review.text }}</p></blockquote>
                <figcaption>{{ review.name }}</figcaption>
              </figure>
            </div>
          </section>
        </div>
        <aside class="col-lg-4" aria-labelledby="visit-title">
          <div class="info-panel">
            <h2 id="visit-title">Ваш визит</h2>
            <dl class="venue-facts">
              <div><dt><AppIcon name="pin" /> Адрес</dt><dd>{{ restaurant.address }}</dd></div>
              <div>
                <dt><AppIcon name="time" /> Часы работы</dt>
                <dd>Ежедневно, {{ formatTime(restaurant.opens) }}–{{ formatTime(restaurant.closes) }}</dd>
              </div>
              <div><dt><AppIcon name="card" /> Средний чек</dt><dd>{{ formatMoney(restaurant.price) }}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
      <BookingDialog ref="booking" :restaurant="restaurant" @close="trigger?.focus()" />
    </article>
  </div>
</template>
