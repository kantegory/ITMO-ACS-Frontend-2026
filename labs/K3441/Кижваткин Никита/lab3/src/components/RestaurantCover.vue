<script setup>
import SvgIcon from './SvgIcon.vue';

defineProps({
  cuisine: { type: String, required: true },
  large: { type: Boolean, default: false },
});
</script>

<template>
  <div class="cover" :class="[`cover-${cuisine}`, { 'cover-lg': large }]">
    <SvgIcon name="dish" />
  </div>
</template>
