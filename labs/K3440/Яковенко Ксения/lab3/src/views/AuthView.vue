<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { useRecipes } from '../composables/useRecipes.js'
import { useTask } from '../composables/useTask.js'
const route = useRoute(),
  router = useRouter()
const register = computed(() => route.path === '/register')
const { authenticate } = useAuth(),
  { load } = useRecipes(),
  { busy, error, run } = useTask()
const email = ref(''),
  password = ref(''),
  confirmation = ref(''),
  name = ref('')
function submit() {
  run(async () => {
    if (register.value && password.value !== confirmation.value)
      throw new Error('Пароли не совпадают.')
    const credentials = { email: email.value.trim(), password: password.value }
    if (register.value) credentials.name = name.value.trim()
    await authenticate(register.value ? '/register' : '/login', credentials)
    await load()
    const next =
      typeof route.query.next === 'string' ? route.query.next : '/profile'
    await router.push(
      next.startsWith('/') && !next.startsWith('//') ? next : '/profile',
    )
  })
}
function demo() {
  email.value = 'demo@prigotovili.local'
  password.value = 'gotovim123'
  submit()
}
</script>
<template>
  <div class="auth-container">
    <h1>{{ register ? 'Создать аккаунт' : 'С возвращением' }}</h1>
    <p>
      {{
        register
          ? 'Сохраняйте рецепты и делитесь своими.'
          : 'Ваши рецепты уже ждут.'
      }}
    </p>
    <form class="vue-form" @submit.prevent="submit">
      <label v-if="register"
        >Имя<input
          v-model="name"
          class="form-control"
          autocomplete="name"
          required
          minlength="2"
          maxlength="60" /></label
      ><label
        >Электронная почта<input
          v-model="email"
          class="form-control"
          type="email"
          autocomplete="email"
          required /></label
      ><label
        >Пароль<input
          v-model="password"
          class="form-control"
          type="password"
          :autocomplete="register ? 'new-password' : 'current-password'"
          required
          minlength="8" /></label
      ><label v-if="register"
        >Повторите пароль<input
          v-model="confirmation"
          class="form-control"
          type="password"
          autocomplete="new-password"
          required
          minlength="8"
      /></label>
      <p v-if="error" class="error-text" role="alert">{{ error }}</p>
      <button class="btn btn-dark" :disabled="busy">
        {{ busy ? 'Подождите…' : register ? 'Зарегистрироваться' : 'Войти' }}
      </button>
    </form>
    <template v-if="!register"
      ><button class="plain-button demo-button" :disabled="busy" @click="demo">
        Войти в демо-аккаунт
      </button>
      <p>
        Нет аккаунта? <RouterLink to="/register">Регистрация</RouterLink>
      </p></template
    >
    <p v-else>Уже есть аккаунт? <RouterLink to="/login">Вход</RouterLink></p>
  </div>
</template>
