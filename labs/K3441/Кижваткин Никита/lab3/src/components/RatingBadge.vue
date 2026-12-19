<script setup>
import SvgIcon from './SvgIcon.vue';

defineProps({
  value: { type: [Number, String], required: true },
  max: { type: Number, default: 5 },
});
</script>

<template>
  <span class="rating text-nowrap" :aria-label="`Рейтинг ${value} из ${max}`">
    <SvgIcon name="star" /> {{ value }}
  </span>
</template>
