<script setup>
defineProps({
  value: { type: Number, required: true },
  label: { type: String, required: true },
});
</script>

<template>
  <div class="card card-body text-center h-100">
    <div class="display-6 fw-bold text-accent">{{ value }}</div>
    <div class="text-muted-tb">{{ label }}</div>
  </div>
</template>
