<script setup>
import { RouterLink } from 'vue-router';
import { cuisines, prices, photo, imageFallback } from '../visit.js';
defineProps({ restaurant: { type: Object, required: true } });
</script>

<template>
  <div class="col-md-6 col-xl-4 restaurant-card">
    <article class="card">
      <img
        class="card-img-top"
        :src="photo(restaurant.photos?.[0])"
        :alt="`Интерьер ${restaurant.name}`"
        @error="imageFallback"
      />
      <div class="card-body">
        <p class="card-meta">
          {{ restaurant.city }} ·
          {{ cuisines[restaurant.cuisine_type] || restaurant.cuisine_type }} ·
          {{ prices[restaurant.price_category] }}
        </p>
        <h3>{{ restaurant.name }}</h3>
        <p class="description">{{ restaurant.description }}</p>
        <p class="small-copy">{{ restaurant.address }}</p>
        <RouterLink
          class="btn btn-primary"
          :to="{ path: '/restaurant', query: { restaurant: restaurant.id } }"
          :aria-label="`О ресторане ${restaurant.name}`"
          >О ресторане</RouterLink
        >
      </div>
    </article>
  </div>
</template>
