<script setup>
import { computed, ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import WorkoutCard from './components/WorkoutCard.vue'

const workouts = [
  { id: 1, title: 'Кардио без прыжков', type: 'Кардио', minutes: 15, level: 'Начальный' },
  { id: 2, title: 'Сильное тело', type: 'Силовая', minutes: 35, level: 'Средний' },
  { id: 3, title: 'Мягкая растяжка', type: 'Растяжка', minutes: 20, level: 'Начальный' },
]

const level = ref('')
const visibleWorkouts = computed(() => {
  if (level.value === '') return workouts
  return workouts.filter((workout) => workout.level === level.value)
})
</script>

<template>
  <AppHeader />
  <main id="workouts" class="container">
    <h1>Тренировки</h1>
    <div class="filter">
      <label for="level">Уровень подготовки</label>
      <select id="level" v-model="level">
        <option value="">Все уровни</option>
        <option>Начальный</option>
        <option>Средний</option>
      </select>
    </div>
    <p role="status">Найдено: {{ visibleWorkouts.length }}</p>
    <ul class="cards">
      <WorkoutCard v-for="workout in visibleWorkouts" :key="workout.id" :workout="workout" />
    </ul>
  </main>
</template>
