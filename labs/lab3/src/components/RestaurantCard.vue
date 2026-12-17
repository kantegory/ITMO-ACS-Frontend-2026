<script setup>
defineProps({ restaurant: { type: Object, required: true } })
</script>

<template>
  <article class="card simple-card restaurant-card">
    <img class="card-img-top" :src="restaurant.photos[0]" :alt="`Интерьер ресторана «${restaurant.name}»`" loading="lazy">
    <div class="card-body">
      <h2 class="h5 card-title">{{ restaurant.name }}</h2>
      <p class="card-text text-secondary small">{{ restaurant.cuisine }} кухня · {{ restaurant.location }}</p>
      <p class="card-text">Средний чек: {{ restaurant.price }} ₽</p>
      <RouterLink class="btn btn-outline-primary" :to="`/restaurant/${restaurant.id}`">Подробнее</RouterLink>
    </div>
  </article>
</template>
