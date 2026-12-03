<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createBooking } from '../api/bookings'
import { useAuth } from '../composables/useAuth'

const props = defineProps({ restaurant: { type: Object, required: true } })
const router = useRouter()
const { getSession } = useAuth()
const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const date = ref(today())
const time = ref('')
const guests = ref(2)
const error = ref('')
const saving = ref(false)

async function submit() {
  error.value = ''
  const session = getSession()
  if (!session) { error.value = 'Сначала войдите в аккаунт, чтобы забронировать столик.'; return }
  if (!date.value || date.value < today() || !time.value || new Date(`${date.value}T${time.value}:00`) <= new Date() || guests.value < 1 || guests.value > 6) {
    error.value = 'Выберите будущую дату, время и количество гостей.'
    return
  }
  saving.value = true
  try {
    await createBooking({ userId: session.userId, restaurantId: props.restaurant.id, date: date.value, time: time.value, guests: Number(guests.value) })
    router.push('/history')
  } catch (problem) {
    error.value = problem.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="filter-box mt-4" @submit.prevent="submit">
    <h2 class="h5 mb-3">Бронирование столика — {{ restaurant.name }}</h2>
    <div class="row g-3">
      <div class="col-12 col-md-4"><label for="bookingDate" class="form-label">Дата</label><input id="bookingDate" v-model="date" class="form-control" type="date" :min="today()" required></div>
      <div class="col-12 col-md-4"><label for="bookingTime" class="form-label">Время</label><select id="bookingTime" v-model="time" class="form-select" required><option value="">Выберите время</option><option v-for="hour in [12,13,14,15,16,17,18,19,20,21]" :key="hour">{{ hour }}:00</option></select></div>
      <div class="col-12 col-md-4"><label for="bookingGuests" class="form-label">Количество гостей</label><select id="bookingGuests" v-model.number="guests" class="form-select" required><option v-for="count in 6" :key="count" :value="count">{{ count }}</option></select></div>
    </div>
    <p v-if="error" class="text-danger small mt-3" role="alert">{{ error }}</p>
    <button class="btn btn-primary mt-3" type="submit" :disabled="saving">{{ saving ? 'Сохраняем...' : 'Подтвердить' }}</button>
  </form>
</template>
