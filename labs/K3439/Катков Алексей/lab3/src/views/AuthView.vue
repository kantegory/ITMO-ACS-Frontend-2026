<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import { useAction } from '../composables/useAction.js'
import { afterLogin } from '../router.js'
import { saveSession } from '../session.js'

const route = useRoute()
const router = useRouter()
const register = route.name === 'register'
const name = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const mismatch = ref(false)
const { error, pending, run } = useAction()

function fillDemo() {
  email.value = 'alexey@example.test'
  password.value = 'RecipeDemo2026!'
}

function submit() {
  return run(async () => {
    mismatch.value = register && password.value !== confirm.value
    if (mismatch.value) throw new Error('Пароли не совпадают.')
    const body = { email: email.value, password: password.value }
    if (register) body.name = name.value
    const result = await api('/auth/' + route.name, { method: 'POST', body })
    saveSession(result)
    await router.replace(afterLogin(route.query.next))
  })
}
</script>

<template>
  <h1>{{ register ? 'Регистрация' : 'Вход' }}</h1>
  <form class="short-form" @submit.prevent="submit">
    <template v-if="register">
      <label for="auth-name" class="form-label">Имя</label>
      <input id="auth-name" v-model="name" class="form-control mb-3" autocomplete="name" minlength="2" maxlength="60" required>
    </template>
    <label for="auth-email" class="form-label">Email</label>
    <input id="auth-email" v-model="email" type="email" class="form-control mb-3" autocomplete="email" maxlength="120" required>
    <label for="auth-password" class="form-label">Пароль</label>
    <input id="auth-password" v-model="password" type="password" class="form-control mb-3"
      :autocomplete="register ? 'new-password' : 'current-password'" :minlength="register ? 8 : 1"
      :aria-describedby="register ? 'password-help' : undefined" maxlength="72" required @input="mismatch = false">
    <template v-if="register">
      <p id="password-help" class="small">Минимум 8 символов.</p>
      <label for="auth-confirm" class="form-label">Повторите пароль</label>
      <input id="auth-confirm" v-model="confirm" type="password" class="form-control mb-3" autocomplete="new-password"
        :aria-invalid="mismatch || undefined" :aria-describedby="mismatch ? 'auth-error' : undefined"
        maxlength="72" required @input="mismatch = false">
    </template>
    <p id="auth-error" class="form-error" role="alert">{{ error }}</p>
    <div class="actions">
      <button class="btn btn-secondary btn-sm" type="submit" :disabled="pending">
        {{ register ? 'Зарегистрироваться' : 'Войти' }}
      </button>
      <button v-if="!register" class="btn btn-outline-secondary btn-sm" type="button" @click="fillDemo">Заполнить данные</button>
      <RouterLink :to="{ name: register ? 'login' : 'register', query: route.query }">
        {{ register ? 'Войти' : 'Регистрация' }}
      </RouterLink>
    </div>
  </form>
</template>
