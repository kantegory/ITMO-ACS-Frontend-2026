<script setup>
import { useTheme } from '@/composables/useTheme';
import SvgIcon from './SvgIcon.vue';

const { theme, toggle } = useTheme();
</script>

<template>
  <button
    class="btn btn-outline-secondary"
    type="button"
    :aria-label="theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'"
    @click="toggle"
  >
    <SvgIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
  </button>
</template>
