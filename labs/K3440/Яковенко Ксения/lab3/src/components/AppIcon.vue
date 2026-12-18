<script setup>
defineProps({ name: { type: String, required: true } })
</script>
<template>
  <svg class="app-icon" width="18" height="18" aria-hidden="true">
    <use :href="`/assets/images/icons.svg#i-${name}`" />
  </svg>
</template>
