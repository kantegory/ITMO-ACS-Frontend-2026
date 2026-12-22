<script setup>
import {ref,watchEffect,onUnmounted} from 'vue'
import {applyTheme,chooseTheme,preferredTheme,followTheme} from '../../shared/client.js'
import {useSession} from './composables/useSession.js'
import Icon from './components/Icon.vue'
const {name} = useSession()
const theme = ref(preferredTheme())
onUnmounted(followTheme(value => { theme.value = value }))
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  chooseTheme(theme.value)
}
watchEffect(()=>applyTheme(theme.value))
</script>
<template>
  <header><nav aria-label="Основная навигация">
    <strong><Icon name="chart"/>Лаборатория метрик</strong>
    <template v-if="name">
      <RouterLink class="btn" to="/">Запуски</RouterLink>
      <RouterLink class="btn" to="/profile"><Icon name="user"/>Кабинет</RouterLink>
    </template>
    <button class="btn" @click="toggleTheme"><Icon name="theme"/>{{ theme==='dark'?'Светлая тема':'Тёмная тема' }}</button>
  </nav></header>
  <main class="wrap"><RouterView/></main>
</template>
