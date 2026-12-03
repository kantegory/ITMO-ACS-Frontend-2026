<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '../api/users'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { saveSession } = useAuth()
const name = ref('')
const email = ref('')
const password = ref('')
const repeat = ref('')
const error = ref('')
const saving = ref(false)
async function submit() {
  error.value = ''
  if (password.value !== repeat.value) { error.value = 'Пароли не совпадают.'; return }
  saving.value = true
  try {
    const data = await register(name.value.trim(), email.value.trim().toLowerCase(), password.value)
    saveSession(data.accessToken)
    router.push('/account')
  } catch (problem) { error.value = problem.message }
  finally { saving.value = false }
}
</script>

<template>
  <main class="container py-5"><div class="form-card mx-auto"><h1 class="h3 mb-4">Регистрация</h1><form @submit.prevent="submit"><div class="mb-3"><label for="registerName" class="form-label">Имя</label><input id="registerName" v-model="name" type="text" class="form-control" maxlength="60" autocomplete="name" required></div><div class="mb-3"><label for="registerEmail" class="form-label">Электронная почта</label><input id="registerEmail" v-model="email" type="email" class="form-control" autocomplete="email" required></div><div class="mb-3"><label for="registerPassword" class="form-label">Пароль</label><input id="registerPassword" v-model="password" type="password" class="form-control" minlength="6" autocomplete="new-password" required><div class="form-text">Минимум 6 символов.</div></div><div class="mb-3"><label for="registerPasswordRepeat" class="form-label">Повторите пароль</label><input id="registerPasswordRepeat" v-model="repeat" type="password" class="form-control" minlength="6" autocomplete="new-password" required></div><button class="btn btn-primary w-100" type="submit" :disabled="saving">{{ saving ? 'Создаём...' : 'Создать аккаунт' }}</button></form><p v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</p><p class="mt-3 mb-0">Уже есть аккаунт? <RouterLink to="/login">Войти</RouterLink></p></div></main>
</template>
