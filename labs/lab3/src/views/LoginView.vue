<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../api/users'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { saveSession } = useAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const saving = ref(false)
async function submit() {
  error.value = ''
  saving.value = true
  try {
    const data = await login(email.value.trim().toLowerCase(), password.value)
    saveSession(data.accessToken)
    router.push('/account')
  } catch (problem) { error.value = problem.message }
  finally { saving.value = false }
}
</script>

<template>
  <main class="container py-5"><div class="form-card mx-auto"><h1 class="h3 mb-4">Вход</h1><form @submit.prevent="submit"><div class="mb-3"><label for="loginEmail" class="form-label">Электронная почта</label><input id="loginEmail" v-model="email" type="email" class="form-control" autocomplete="email" required></div><div class="mb-3"><label for="loginPassword" class="form-label">Пароль</label><input id="loginPassword" v-model="password" type="password" class="form-control" autocomplete="current-password" required></div><button class="btn btn-primary w-100" type="submit" :disabled="saving">{{ saving ? 'Входим...' : 'Войти' }}</button></form><p v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</p><p class="mt-3 mb-0">Нет аккаунта? <RouterLink to="/register">Зарегистрироваться</RouterLink></p></div></main>
</template>
