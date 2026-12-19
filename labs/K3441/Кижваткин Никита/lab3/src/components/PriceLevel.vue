<script setup>
defineProps({ level: { type: Number, required: true } });
</script>

<template>
  <span class="price-level" :aria-label="`Уровень цен ${level} из 4`">
    {{ '₽'.repeat(level) }}<span class="off" aria-hidden="true">{{ '₽'.repeat(4 - level) }}</span>
  </span>
</template>
