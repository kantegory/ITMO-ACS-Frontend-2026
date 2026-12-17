<script setup>
defineProps({ loading: Boolean, error: String, success: String });
</script>
<template>
  <p v-if="loading" role="status" class="muted">Загрузка…</p>
  <p v-if="error" role="alert" class="notice error">{{ error }}</p>
  <p v-if="success" role="status" class="notice success">{{ success }}</p>
</template>
