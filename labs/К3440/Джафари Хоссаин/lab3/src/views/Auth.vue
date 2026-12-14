<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { errorMessage } from '../api.js'

const props = defineProps({ mode: { type: String, required: true } })
const router = useRouter()
const { signIn } = useAuth()
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  error.value = ''
  const fields = { email: email.value.trim().toLowerCase(), password: password.value }
  if (props.mode === 'register') fields.name = name.value.trim()

  try {
    await signIn(props.mode, fields)
    await router.push('/profile')
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="panel auth mx-auto">
    <h1>{{ mode === 'register' ? 'Регистрация' : 'Вход' }}</h1>
    <form @submit.prevent="submit">
      <label v-if="mode === 'register'" class="d-block mb-3">
        Имя <input v-model="name" class="form-control" autocomplete="name" required>
      </label>
      <label class="d-block mb-3">
        Email <input v-model="email" class="form-control" type="email" autocomplete="email" required>
      </label>
      <label class="d-block mb-3">
        Пароль <input v-model="password" class="form-control" type="password" minlength="8"
          :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" required>
      </label>
      <p v-if="error" role="alert">{{ error }}</p>
      <button class="btn btn-success" :disabled="busy">{{ mode === 'register' ? 'Создать аккаунт' : 'Войти' }}</button>
    </form>
    <RouterLink v-if="mode === 'login'" to="/register">Создать аккаунт</RouterLink>
    <RouterLink v-else to="/login">Уже есть аккаунт</RouterLink>
  </section>
</template>
