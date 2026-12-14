<template><main id="main-content" class="container py-5"><div class="row justify-content-center"><form class="auth-card card border-0 shadow-sm col-md-6" @submit.prevent="submit"><div class="card-body p-4 p-md-5"><h1 class="h3 mb-4">Вход в аккаунт</h1><label class="form-label">Email</label><input v-model="email" class="form-control mb-3" type="email" required /><label class="form-label">Пароль</label><input v-model="password" class="form-control mb-3" type="password" required /><div v-if="error" class="alert alert-danger">{{ error }}</div><button class="btn btn-primary w-100">Войти</button><p class="text-center text-muted mt-3 mb-0">Нет аккаунта? <RouterLink to="/register">Зарегистрироваться</RouterLink></p></div></form></div></main></template>
<script setup>
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
const email = ref(''); const password = ref(''); const error = ref(''); const { login } = useAuth()
async function submit() { try { await login(email.value.trim(), password.value) } catch (e) { error.value = e.response?.data?.message || (e.code === 'ERR_NETWORK' ? 'Сервер JobHub не запущен. Запустите API на порту 3000.' : 'Ошибка входа') } }
</script>
