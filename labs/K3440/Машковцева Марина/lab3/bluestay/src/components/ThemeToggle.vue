<script setup>
import UiIcon from './UiIcon.vue'
import { useTheme } from '@/composables/useTheme'

const { isDark, toggleTheme } = useTheme()
</script>

<template>
  <button
    id="theme-toggle"
    type="button"
    class="btn btn-outline-primary theme-toggle"
    @click="toggleTheme"
  >
    <UiIcon :name="isDark ? 'sun' : 'moon'" />

    <span class="theme-label">
      {{ isDark ? 'Светлая тема' : 'Тёмная тема' }}
    </span>
  </button>
</template>
