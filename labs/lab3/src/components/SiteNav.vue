<script setup>
import { ref } from 'vue'
import { useAuth } from '../composables/useAuth'

const opened = ref(false)
const { session } = useAuth()
function close() { opened.value = false }
</script>

<template>
  <nav class="navbar navbar-expand-lg bg-body-tertiary border-bottom">
    <div class="container">
      <RouterLink class="navbar-brand fw-semibold" to="/" @click="close">Столик</RouterLink>
      <button class="navbar-toggler" type="button" :aria-expanded="opened" aria-controls="mainNav" aria-label="Открыть меню" @click="opened = !opened"><span class="navbar-toggler-icon"></span></button>
      <div id="mainNav" class="collapse navbar-collapse" :class="{ show: opened }">
        <div class="navbar-nav me-auto">
          <RouterLink class="nav-link" to="/" @click="close">Рестораны</RouterLink>
          <RouterLink class="nav-link" to="/history" @click="close">Мои бронирования</RouterLink>
          <RouterLink class="nav-link" to="/account" @click="close">Личный кабинет</RouterLink>
        </div>
        <div v-if="!session" class="navbar-nav">
          <RouterLink class="nav-link" to="/login" @click="close">Вход</RouterLink>
          <RouterLink class="nav-link" to="/register" @click="close">Регистрация</RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>
