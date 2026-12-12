<script setup>
defineProps({ loading: Boolean, error: Object })
defineEmits(['retry'])
</script>

<template>
  <p v-if="loading" role="status">Загрузка...</p>
  <div v-if="error">
    <p class="form-error" role="alert">{{ error.message }}</p>
    <button class="btn btn-secondary btn-sm" type="button" @click="$emit('retry')">Повторить</button>
  </div>
</template>
