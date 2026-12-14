<script setup>
import { computed, onMounted, ref } from 'vue'
import WorkoutCard from '../components/WorkoutCard.vue'
import { api, errorMessage } from '../api.js'

const workouts = ref([])
const levels = ref([])
const types = ref([])
const query = ref('')
const level = ref('')
const type = ref('')
const minutes = ref('')
const loading = ref(true)
const error = ref('')

const filtered = computed(() => workouts.value.filter((workout) =>
  workout.title.toLowerCase().includes(query.value.trim().toLowerCase()) &&
  (!level.value || workout.level_id === level.value) &&
  (!type.value || workout.workout_type_id === type.value) &&
  (!minutes.value || workout.duration_minutes <= Number(minutes.value))
))

function reset() {
  query.value = ''
  level.value = ''
  type.value = ''
  minutes.value = ''
}

onMounted(async () => {
  try {
    workouts.value = (await api.get('/workouts')).data
    levels.value = (await api.get('/levels')).data
    types.value = (await api.get('/workout-types')).data
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <h1>Тренировки</h1>
  <form class="row g-3 mb-4" @submit.prevent @reset.prevent="reset">
    <label class="col-md-3">Название<input v-model="query" class="form-control" type="search"></label>
    <label class="col-md-3">Уровень
      <select v-model="level" class="form-select">
        <option value="">Любой</option>
        <option v-for="item in levels" :key="item.id" :value="item.id">{{ item.name }}</option>
      </select>
    </label>
    <label class="col-md-3">Тип
      <select v-model="type" class="form-select">
        <option value="">Любой</option>
        <option v-for="item in types" :key="item.id" :value="item.id">{{ item.name }}</option>
      </select>
    </label>
    <label class="col-md-3">Не дольше, мин<input v-model="minutes" class="form-control" type="number" min="1"></label>
    <div><button class="btn btn-outline-success" type="reset">Сбросить</button></div>
  </form>
  <p v-if="loading" role="status">Загрузка…</p>
  <p v-else-if="error" role="alert">{{ error }}</p>
  <template v-else>
    <p role="status">Найдено: {{ filtered.length }}</p>
    <div class="row g-3">
      <div v-for="item in filtered" :key="item.id" class="col-md-4">
        <WorkoutCard :workout="item"
          :level="levels.find((level) => level.id === item.level_id)?.name"
          :type="types.find((type) => type.id === item.workout_type_id)?.name" />
      </div>
    </div>
  </template>
</template>
