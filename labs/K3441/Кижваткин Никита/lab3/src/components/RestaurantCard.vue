<script setup>
import { useFormat } from '@/composables/useFormat';
import PriceLevel from './PriceLevel.vue';
import RatingBadge from './RatingBadge.vue';
import RestaurantCover from './RestaurantCover.vue';
import SvgIcon from './SvgIcon.vue';

defineProps({ restaurant: { type: Object, required: true } });

const { cuisineName } = useFormat();
</script>

<template>
  <article class="card h-100 restaurant-card">
    <div class="card-img-top overflow-hidden">
      <RestaurantCover :cuisine="restaurant.cuisine" />
    </div>
    <div class="card-body">
      <div class="d-flex justify-content-between gap-2">
        <h3 class="h5 card-title">
          <RouterLink class="stretched-link text-reset text-decoration-none" :to="{ name: 'restaurant', params: { id: restaurant.id } }">
            {{ restaurant.name }}
          </RouterLink>
        </h3>
        <RatingBadge :value="restaurant.rating" />
      </div>
      <p class="card-text text-muted-tb mb-2">{{ restaurant.description }}</p>
      <p class="small mb-0"><SvgIcon name="pin" /> {{ restaurant.city }}, {{ restaurant.address }}</p>
    </div>
    <div class="card-footer bg-transparent d-flex justify-content-between">
      <span class="badge text-bg-secondary">{{ cuisineName(restaurant.cuisine) }}</span>
      <PriceLevel :level="restaurant.price_level" />
    </div>
  </article>
</template>
