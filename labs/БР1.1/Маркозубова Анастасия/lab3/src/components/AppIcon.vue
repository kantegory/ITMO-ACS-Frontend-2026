<script setup>
defineProps({ name: { type: String, required: true } });
</script>
<template>
  <svg class="icon" aria-hidden="true" focusable="false">
    <use :href="`/assets/sprite.svg#${name}`"></use>
  </svg>
</template>
