<script setup>
defineProps({
  restaurant: { type: Object, required: true },
});
</script>

<template>
  <article class="card h-100">
    <img class="card-img-top restaurant-photo" :src="'/' + restaurant.photo" :alt="restaurant.alt">
    <div class="card-body">
      <h2 class="h5 card-title">{{ restaurant.name }}</h2>
      <p class="text-body-secondary mb-2">{{ restaurant.cuisine }} · {{ restaurant.district }}</p>
      <p class="mb-1">{{ restaurant.address }}</p>
      <p class="mb-0">Средний чек {{ restaurant.price.toLocaleString('ru-RU') }} ₽</p>
    </div>
  </article>
</template>
