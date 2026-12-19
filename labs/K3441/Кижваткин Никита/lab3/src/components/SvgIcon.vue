<script setup>
defineProps({
  name: { type: String, required: true },
  label: { type: String, default: '' },
});
</script>

<template>
  <svg class="icon" :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'">
    <use :href="`/sprite.svg#${name}`" />
  </svg>
</template>
