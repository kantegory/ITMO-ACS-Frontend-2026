<script setup>
import { ref, watch } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useLoad } from '../composables/useLoad'
import { getUser } from '../api/users'

const { session, clearSession, getSession } = useAuth()
const user = ref(null)
const { loading, error, load } = useLoad()
watch(session, async () => {
  const saved = getSession()
  user.value = saved ? await load(() => getUser(saved.userId)) : null
}, { immediate: true })
</script>

<template>
  <main class="container py-4"><h1 class="h2 mb-4">Личный кабинет</h1><p v-if="loading">Загрузка...</p><div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div><div v-else-if="!session" class="alert alert-info">Войдите или зарегистрируйтесь, чтобы видеть свои данные. <RouterLink to="/login">Перейти ко входу</RouterLink></div><div v-else-if="user" class="card simple-card"><div class="card-body"><h2 class="h5">Мои данные</h2><dl class="row mb-3"><dt class="col-sm-3">Имя</dt><dd class="col-sm-9">{{ user.name }}</dd><dt class="col-sm-3">Почта</dt><dd class="col-sm-9">{{ user.email }}</dd></dl><RouterLink class="btn btn-outline-primary me-2 mb-2" to="/history">История бронирований</RouterLink><button type="button" class="btn btn-outline-secondary mb-2" @click="clearSession">Выйти</button></div></div></main>
</template>
