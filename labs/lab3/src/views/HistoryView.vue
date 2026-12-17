<script setup>
import { ref, watch } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useLoad } from '../composables/useLoad'
import { getBookings } from '../api/bookings'
import { getRestaurants } from '../api/restaurants'
import BookingCard from '../components/BookingCard.vue'

const { session, getSession } = useAuth()
const bookings = ref([])
const restaurants = ref([])
const { loading, error, load } = useLoad()
watch(session, async () => {
  const saved = getSession()
  if (!saved) { bookings.value = []; return }
  const result = await load(() => Promise.all([getBookings(saved.userId), getRestaurants()]))
  if (result) [bookings.value, restaurants.value] = result
}, { immediate: true })
function findRestaurant(id) { return restaurants.value.find(item => item.id === id) || null }
</script>

<template>
  <main class="container py-4"><h1 class="h2 mb-4">История бронирований</h1><p v-if="loading">Загрузка...</p><div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div><div v-else-if="!session" class="alert alert-info">Чтобы посмотреть историю, сначала <RouterLink to="/login">войдите</RouterLink>.</div><div v-else-if="!bookings.length" class="alert alert-light border">Бронирований пока нет. <RouterLink to="/">Выбрать ресторан</RouterLink></div><div v-else class="row g-3"><div v-for="booking in bookings" :key="booking.id" class="col-12 col-md-6"><BookingCard :booking="booking" :restaurant="findRestaurant(booking.restaurantId)" /></div></div></main>
</template>
