<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api, errorMessage } from '../api.js'
import { useAuth } from '../composables/useAuth.js'

const route = useRoute()
const { token, loadProfile, saveProgress } = useAuth()
const workout = ref(null)
const error = ref('')
const status = ref('')
const busy = ref(false)

onMounted(async () => {
  try {
    workout.value = (await api.get('/workouts/' + encodeURIComponent(route.params.id))).data
  } catch (cause) {
    error.value = cause.response?.status === 404 ? 'Тренировка не найдена.' : errorMessage(cause)
  }
})

async function complete() {
  busy.value = true
  try {
    const profile = await loadProfile()
    if (!profile.completed.includes(workout.value.id)) {
      await saveProgress([...profile.completed, workout.value.id])
    }
    status.value = 'Тренировка отмечена в личном кабинете.'
  } catch (cause) {
    status.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <RouterLink to="/workouts">Все тренировки</RouterLink>
  <p v-if="error" role="alert">{{ error }}</p>
  <article v-else-if="workout">
    <h1>{{ workout.title }}</h1>
    <p>{{ workout.duration_minutes }} мин · {{ workout.description }}</p>
    <section class="panel mb-3">
      <h2>Порядок упражнений</h2>
      <ol><li v-for="exercise in workout.exercises" :key="exercise">{{ exercise }}</li></ol>
    </section>
    <section class="panel mb-3">
      <h2>Пример видеоразминки</h2>
      <div class="ratio ratio-16x9 video">
        <iframe src="https://www.youtube-nocookie.com/embed/R0mMyV5OtcM"
          title="Видеоразминка" loading="lazy" allowfullscreen></iframe>
      </div>
    </section>
    <button v-if="token" class="btn btn-success" :disabled="busy" @click="complete">Отметить выполненной</button>
    <RouterLink v-else to="/login">Войдите, чтобы сохранить прогресс</RouterLink>
    <p role="status">{{ status }}</p>
  </article>
  <p v-else role="status">Загрузка…</p>
</template>
