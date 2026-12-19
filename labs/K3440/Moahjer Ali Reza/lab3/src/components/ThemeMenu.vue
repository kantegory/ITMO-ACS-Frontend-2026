<script setup>
import { ref, watchEffect, onUnmounted } from 'vue'
import AppIcon from './AppIcon.vue'

const themes = { system: 'Системная', light: 'Светлая', dark: 'Тёмная' }
const media = matchMedia('(prefers-color-scheme: dark)')
const dark = ref(media.matches)
const choice = ref(document.documentElement.dataset.themeChoice || 'system')
function sync() { dark.value = media.matches }
media.addEventListener('change', sync)
onUnmounted(() => media.removeEventListener('change', sync))
watchEffect(() => {
  const root = document.documentElement
  root.dataset.themeChoice = choice.value
  root.dataset.theme = choice.value === 'system' ? (dark.value ? 'dark' : 'light') : choice.value
  localStorage.setItem('carpetshop_theme', choice.value)
})
</script>

<template>
  <li class="nav-item dropdown ms-md-2">
    <button class="nav-link dropdown-toggle theme-dropdown-btn" id="themeDropdown"
      data-bs-toggle="dropdown" aria-expanded="false" :aria-label="'Выбрать тему оформления. Сейчас: ' + themes[choice]">
      <AppIcon :name="choice" />
    </button>
    <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="themeDropdown">
      <li v-for="(label, key) in themes" :key="key">
        <button class="dropdown-item theme-option" :class="{active: choice === key}"
          :aria-pressed="choice === key" :data-theme-choice="key" @click="choice = key">
          <AppIcon :name="key" /> {{ label }}
        </button>
      </li>
    </ul>
  </li>
</template>
