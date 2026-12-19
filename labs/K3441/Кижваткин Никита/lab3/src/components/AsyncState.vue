<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
});
</script>

<template>
  <div v-if="loading" class="text-center py-5">
    <div class="spinner-border text-secondary" role="status"><span class="visually-hidden">Загрузка…</span></div>
  </div>
  <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
  <slot v-else />
</template>
