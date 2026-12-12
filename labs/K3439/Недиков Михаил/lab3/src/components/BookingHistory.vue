<script setup>
import AppIcon from './AppIcon.vue';
import { formatVisit, visitDate } from '../format.js';
import { catalogLink, restaurantLink } from '../navigation.js';

defineProps({ bookings: { type: Array, required: true } });
</script>

<template>
  <ul v-if="bookings.length" class="list-unstyled booking-list" role="list">
    <li v-for="booking in bookings" :key="booking.id" class="booking-row">
      <div>
        <h3><RouterLink :to="restaurantLink(booking.restaurantId)">{{ booking.restaurantName }}</RouterLink></h3>
        <p>
          <time :datetime="booking.date + 'T' + booking.time + ':00+03:00'">
            {{ formatVisit(visitDate(booking.date, booking.time)) }}, {{ booking.time }}
          </time>
          · Гостей: {{ booking.guests }}
        </p>
      </div>
      <span class="booking-badge">
        {{ visitDate(booking.date, booking.time) >= Date.now() ? 'Предстоящее' : 'Прошедшее' }}
      </span>
    </li>
  </ul>
  <div v-else class="empty-history">
    <AppIcon name="calendar" />
    <h3>Пока нет бронирований</h3>
    <p>Выберите ресторан и забронируйте первый столик.</p>
    <RouterLink class="btn btn-olive" :to="catalogLink">Перейти к ресторанам</RouterLink>
  </div>
</template>
