<script setup>
defineProps({
  restaurant: { type: Object, required: true },
});
</script>

<template>
  <article class="card h-100">
    <img class="card-img-top restaurant-photo" :src="'/' + restaurant.photo" :alt="restaurant.alt">
    <div class="card-body d-flex flex-column align-items-start">
      <h2 class="h5 card-title">{{ restaurant.name }}</h2>
      <p class="text-body-secondary mb-2">{{ restaurant.cuisine }} · {{ restaurant.district }}</p>
      <p class="mb-1">{{ restaurant.address }}</p>
      <p class="mb-3">Средний чек {{ restaurant.price.toLocaleString('ru-RU') }} ₽</p>
      <RouterLink class="btn btn-primary mt-auto" :to="{ name: 'restaurant', params: { id: restaurant.id } }"
        :aria-label="'Подробнее о ресторане: ' + restaurant.name">
        Подробнее
      </RouterLink>
    </div>
  </article>
</template>
