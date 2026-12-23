<template>
  <span class="restaurant-price" aria-hidden="true">{{ price }}</span>
  <span class="visually-hidden">{{ prices[price] }}</span>
</template>

<script>
export default {
  name: 'RestaurantPrice',

  props: {
    price: {
      type: String,
      required: true
    }
  },

  data() {
    return {
      prices: {
        '₽': 'недорого',
        '₽₽': 'средние цены',
        '₽₽₽': 'дорого'
      }
    }
  }
}
</script>

<style scoped>
.restaurant-price {
  color: var(--price-color);
  font-weight: bold;
}
</style>
