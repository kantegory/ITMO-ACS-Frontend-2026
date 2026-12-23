<template>
  <div class="card h-100 restaurant-card">
    <img src="/placeholder.svg" class="card-img-top restaurant-card__photo" alt="">

    <div class="card-body">
      <h2 class="h5 card-title">{{ restaurant.name }}</h2>
      <p class="card-text text-secondary">
        <base-icon name="location" />
        {{ restaurant.city }}, {{ restaurant.address }}
      </p>
      <p class="card-text">
        {{ restaurant.cuisine }} кухня
        <restaurant-price :price="restaurant.price" />
      </p>
      <router-link class="btn btn-outline-primary" :to="{ name: 'restaurant', params: { id: restaurant.id } }">
        Подробнее<span class="visually-hidden"> о ресторане {{ restaurant.name }}</span>
      </router-link>
    </div>
  </div>
</template>

<script>
import BaseIcon from '@/components/common/BaseIcon.vue'
import RestaurantPrice from '@/components/restaurants/RestaurantPrice.vue'

export default {
  name: 'RestaurantCard',

  components: { BaseIcon, RestaurantPrice },

  props: {
    restaurant: {
      type: Object,
      required: true
    }
  }
}
</script>

<style scoped>
.restaurant-card__photo {
  height: 180px;
  object-fit: cover;
}
</style>
