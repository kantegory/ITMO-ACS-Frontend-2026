<script setup>
defineProps({
  name: { type: String, required: true },
  text: { type: String, required: true }
})
</script>

<template>
  <div class="card h-100">
    <div class="card-body">
      <h2 class="h5 card-title">{{ name }}</h2>
      <p class="card-text mb-0" style="white-space: pre-wrap">{{ text }}</p>
    </div>
  </div>
</template>
