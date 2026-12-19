<script setup>
defineProps({ title: { type: String, default: 'Страница не найдена' } })
</script>

<template>
  <h1 class="h2">{{ title }}</h1>
  <RouterLink to="/">Вернуться в каталог</RouterLink>
</template>
