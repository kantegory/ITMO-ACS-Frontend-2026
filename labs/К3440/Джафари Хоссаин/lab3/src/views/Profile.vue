<script setup>
import { computed, onMounted, ref } from 'vue'
import { api, errorMessage } from '../api.js'
import { useAuth } from '../composables/useAuth.js'

const { token, loadProfile, signOut } = useAuth()
const profile = ref(null)
const workouts = ref([])
const plans = ref([])
const error = ref('')
const loading = ref(true)
const completed = computed(() => workouts.value.filter((workout) =>
  profile.value?.completed.includes(workout.id)
))

function logout() {
  signOut()
  profile.value = null
}

onMounted(async () => {
  try {
    workouts.value = (await api.get('/workouts')).data
    plans.value = (await api.get('/training-plans')).data
    if (token.value) profile.value = await loadProfile()
  } catch (cause) {
    if (cause.response?.status === 401 || cause.response?.status === 403) logout()
    else error.value = errorMessage(cause)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <h1>Личный кабинет</h1>
  <p v-if="loading" role="status">Загрузка…</p>
  <p v-else-if="error" role="alert">{{ error }}</p>
  <template v-else-if="profile">
    <p>{{ profile.name }} · {{ profile.email }}</p>
    <button class="btn btn-outline-success" @click="logout">Выйти</button>
    <h2 class="mt-4">Мой прогресс</h2>
    <ul v-if="completed.length">
      <li v-for="item in completed" :key="item.id">{{ item.title }}</li>
    </ul>
    <p v-else>Пока нет выполненных тренировок.</p>
  </template>
  <p v-else><RouterLink to="/login">Войдите</RouterLink>, чтобы увидеть личный прогресс.</p>
  <section v-for="plan in plans" :key="plan.id" class="panel mt-4">
    <h2>{{ plan.title }}</h2>
    <ul>
      <li v-for="item in plan.workouts" :key="item.day">
        {{ item.day }} —
        <RouterLink :to="'/workouts/' + item.workout_id">
          {{ workouts.find((workout) => workout.id === item.workout_id)?.title }}
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
