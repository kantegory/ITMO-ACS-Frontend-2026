<script setup>
import AppIcon from './AppIcon.vue';
import { restaurantLink } from '../navigation.js';
import { formatMoney, formatRating, photoSource } from '../format.js';

defineProps({ restaurant: { type: Object, required: true } });
</script>

<template>
  <article class="card restaurant-card h-100">
    <img v-if="restaurant.photos[0]" class="card-img-top" :src="photoSource(restaurant.photos[0].file)"
         :alt="restaurant.photos[0].alt" width="840" height="560">
    <div class="card-body">
      <div class="card-heading">
        <h3>
          <RouterLink class="stretched-link" :to="restaurantLink(restaurant.id)">{{ restaurant.name }}</RouterLink>
        </h3>
        <span class="rating">
          <span class="visually-hidden">Оценка </span><AppIcon name="star" /> {{ formatRating(restaurant.rating) }}<span class="visually-hidden"> из 5</span>
        </span>
      </div>
      <p class="card-meta">{{ restaurant.cuisineName }} · {{ restaurant.districtName }}</p>
      <strong class="price-tag">{{ formatMoney(restaurant.price) }}</strong>
      <span class="card-meta"> / средний чек</span>
      <span class="card-action"><AppIcon name="right" /></span>
    </div>
  </article>
</template>
