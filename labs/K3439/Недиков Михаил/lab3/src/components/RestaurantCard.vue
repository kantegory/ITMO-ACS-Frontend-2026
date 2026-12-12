<script setup>
import AppIcon from './AppIcon.vue';
import { formatMoney, formatRating, photoSource } from '../format.js';

defineProps({ restaurant: { type: Object, required: true } });
</script>

<template>
  <article class="card restaurant-card h-100">
    <img v-if="restaurant.photos[0]" class="card-img-top" :src="photoSource(restaurant.photos[0].file)"
         :alt="restaurant.photos[0].alt" width="840" height="560">
    <div class="card-body">
      <div class="card-heading">
        <h3>{{ restaurant.name }}</h3>
        <span class="rating" :aria-label="'Оценка ' + formatRating(restaurant.rating) + ' из 5'">
          <span aria-hidden="true">★</span> {{ formatRating(restaurant.rating) }}
        </span>
      </div>
      <p class="card-meta">{{ restaurant.cuisineName }} · {{ restaurant.districtName }}</p>
      <strong class="price-tag">{{ formatMoney(restaurant.price) }}</strong>
      <span class="card-meta"> / средний чек</span>
      <span class="card-action"><AppIcon name="right" /></span>
    </div>
  </article>
</template>
