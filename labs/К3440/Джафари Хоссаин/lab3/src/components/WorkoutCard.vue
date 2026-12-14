<script setup>
defineProps({
  workout: { type: Object, required: true },
  level: String,
  type: String,
})
</script>

<template>
  <article class="panel workout-card h-100">
    <p class="eyebrow">{{ level }} · {{ type }} · {{ workout.duration_minutes }} мин</p>
    <h2 class="h4">{{ workout.title }}</h2>
    <p>{{ workout.description }}</p>
    <RouterLink class="btn btn-outline-success" :to="'/workouts/' + workout.id">
      Открыть тренировку
    </RouterLink>
  </article>
</template>
