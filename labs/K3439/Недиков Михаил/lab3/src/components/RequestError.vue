<script setup>
defineProps({ message: { type: String, required: true } });
defineEmits(['retry']);
</script>

<template>
  <div>
    <p class="form-message" role="alert">{{ message }}</p>
    <button class="btn btn-outline-olive mt-3" type="button" @click="$emit('retry')">
      Повторить попытку
    </button>
  </div>
</template>
