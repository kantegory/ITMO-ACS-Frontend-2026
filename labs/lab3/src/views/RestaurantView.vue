<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getRestaurant } from '../api/restaurants'
import { useLoad } from '../composables/useLoad'
import BookingForm from '../components/BookingForm.vue'

const route = useRoute()
const restaurant = ref(null)
const bookingOpen = ref(false)
const { loading, error, load } = useLoad()
watch(() => route.params.id, async id => {
  restaurant.value = null
  bookingOpen.value = false
  restaurant.value = await load(() => getRestaurant(id))
  if (restaurant.value) document.title = `${restaurant.value.name} — Столик`
}, { immediate: true })
</script>

<template>
  <main class="container py-4">
    <RouterLink class="small" to="/">← К списку ресторанов</RouterLink>
    <p v-if="loading" class="mt-3">Загрузка...</p>
    <p v-else-if="error" class="alert mt-3" :class="error === 'Запись не найдена.' ? 'alert-warning' : 'alert-danger'" role="alert">{{ error === 'Запись не найдена.' ? 'Ресторан не найден.' : error }}</p>
    <div v-else-if="restaurant">
      <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mt-3 mb-3"><div><h1 class="h2 mb-1">{{ restaurant.name }}</h1><p class="text-secondary mb-0">{{ restaurant.cuisine }} кухня · {{ restaurant.location }} · {{ restaurant.address }} · средний чек {{ restaurant.price }} ₽</p></div><button class="btn btn-primary" type="button" @click="bookingOpen = !bookingOpen">Забронировать столик</button></div>
      <p class="mb-4">{{ restaurant.description }}</p>
      <BookingForm v-if="bookingOpen" :restaurant="restaurant" />
      <h2 class="h4 mb-3 mt-4">Фотографии</h2><div class="row g-3 mb-4"><div v-for="(photo, index) in restaurant.photos" :key="photo" class="col-12 col-md-6"><img class="detail-photo" :src="photo" :alt="`Фото ${index + 1} ресторана «${restaurant.name}»`" loading="lazy"></div></div>
      <div class="row g-4"><section class="col-12 col-lg-6"><h2 class="h4 mb-3">Меню</h2><div class="list-group"><div v-for="dish in restaurant.menu" :key="dish[0]" class="list-group-item d-flex justify-content-between gap-3"><span>{{ dish[0] }}</span><span class="text-nowrap">{{ dish[1] }}</span></div></div></section><section class="col-12 col-lg-6"><h2 class="h4 mb-3">Отзывы</h2><div v-for="review in restaurant.reviews" :key="review[0]" class="review"><strong>{{ review[0] }}</strong><p class="mb-0 mt-1">{{ review[1] }}</p></div></section></div>
    </div>
  </main>
</template>
