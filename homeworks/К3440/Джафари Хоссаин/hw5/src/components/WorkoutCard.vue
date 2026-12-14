<script setup>
defineProps({
  workout: { type: Object, required: true },
})
</script>

<template>
  <li class="card">
    <p class="meta">{{ workout.type }} · {{ workout.minutes }} мин</p>
    <h2>{{ workout.title }}</h2>
    <p>Уровень: {{ workout.level }}</p>
  </li>
</template>
