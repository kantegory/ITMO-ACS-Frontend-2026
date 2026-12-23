<template>
  <div v-if="isLoading" class="text-center my-4">
    <div class="spinner-border" role="status">
      <span class="visually-hidden">Загрузка...</span>
    </div>
  </div>

  <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
</template>

<script>
export default {
  name: 'RequestStatus',

  props: {
    isLoading: {
      type: Boolean,
      default: false
    },
    error: {
      type: String,
      default: ''
    }
  }
}
</script>
