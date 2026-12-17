<script setup>
defineProps({ booking: { type: Object, required: true }, restaurant: { type: Object, default: null } })
function prettyDate(date) { return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU') }
</script>

<template>
  <article class="card simple-card h-100"><div class="card-body">
    <h2 class="h5"><RouterLink v-if="restaurant" :to="`/restaurant/${restaurant.id}`">{{ restaurant.name }}</RouterLink><span v-else>Ресторан больше не доступен</span></h2>
    <p class="mb-1">{{ prettyDate(booking.date) }} в {{ booking.time }}</p>
    <p class="mb-1">Гостей: {{ booking.guests }}</p>
  </div></article>
</template>
