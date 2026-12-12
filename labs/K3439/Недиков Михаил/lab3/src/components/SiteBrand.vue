<script setup>
import AppIcon from './AppIcon.vue';
</script>

<template>
  <RouterLink class="wordmark" :to="{ name: 'catalog' }">
    <span class="brand-mark"><AppIcon name="cutlery" /></span>
    <span>За столом</span>
  </RouterLink>
</template>
