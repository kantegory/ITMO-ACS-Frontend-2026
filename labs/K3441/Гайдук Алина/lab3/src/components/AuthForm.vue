<script setup>
import { computed, onScopeDispose, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

const props = defineProps({
  register: Boolean,
})

const router = useRouter()
const { authenticate, restoring, restoreFailed } = useAuth()
const fields = reactive({ name: '', email: '', password: '' })
const errorMessage = ref('')
const submitting = ref(false)
const controller = new AbortController()
const title = computed(() => props.register ? 'Регистрация' : 'Вход')

onScopeDispose(() => controller.abort())

async function submit() {
  if (submitting.value || restoring.value) return

  submitting.value = true
  errorMessage.value = ''
  const credentials = { email: fields.email.trim(), password: fields.password }
  if (props.register) credentials.name = fields.name.trim()

  try {
    await authenticate(props.register ? '/register' : '/login', credentials, controller.signal)
    fields.password = ''
    await router.replace({ name: 'profile' })
  } catch (error) {
    if (controller.signal.aborted) return

    if (!props.register && error.response?.status === 400) {
      errorMessage.value = 'Неверная почта или пароль.'
    } else if (props.register && error.response?.data === 'Email already exists') {
      errorMessage.value = 'Аккаунт с такой почтой уже есть.'
    } else {
      errorMessage.value = props.register
        ? 'Не удалось зарегистрироваться. Попробуйте ещё раз.'
        : 'Не удалось войти. Попробуйте ещё раз.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="surface auth-panel mx-auto">
    <h1 id="auth-title" class="h2 mb-4">{{ title }}</h1>

    <div v-if="restoreFailed" class="mb-4">
      <p class="text-danger mb-2" role="alert">Не удалось проверить сохранённый вход.</p>
      <button
        class="btn btn-outline-secondary"
        type="button"
        :disabled="restoring || submitting"
        @click="router.replace({ name: 'profile' })"
      >
        {{ restoring ? 'Проверяем…' : 'Повторить проверку' }}
      </button>
    </div>

    <form method="post" aria-labelledby="auth-title" @submit.prevent="submit">
      <div v-if="register" class="mb-3">
        <label class="form-label" for="display-name">Имя</label>
        <input
          id="display-name"
          v-model="fields.name"
          class="form-control"
          name="name"
          type="text"
          autocomplete="given-name"
          pattern=".*\S.*"
          maxlength="60"
          required
        >
      </div>
      <div class="mb-3">
        <label class="form-label" for="email">Электронная почта</label>
        <input
          id="email"
          v-model="fields.email"
          class="form-control"
          name="email"
          type="email"
          autocomplete="username"
          aria-describedby="auth-email-hint"
          required
        >
      </div>
      <div class="mb-4">
        <label class="form-label" for="password">Пароль</label>
        <input
          id="password"
          v-model="fields.password"
          class="form-control"
          name="password"
          type="password"
          :autocomplete="register ? 'new-password' : 'current-password'"
          aria-describedby="password-hint"
          minlength="6"
          required
        >
        <div id="password-hint" class="form-text">Минимум 6 символов.</div>
      </div>
      <button class="btn btn-success w-100" type="submit" :disabled="submitting || restoring">
        {{ register ? 'Зарегистрироваться' : 'Войти' }}
      </button>
    </form>

    <p v-if="errorMessage" class="text-danger mt-3 mb-0" role="alert">{{ errorMessage }}</p>
    <template v-if="register">
      <p id="auth-email-hint" class="text-body-secondary mt-3 mb-4">Можно использовать тестовую электронную почту.</p>
      <p class="mb-0">Уже есть аккаунт? <RouterLink :to="{ name: 'login' }">Войти</RouterLink></p>
    </template>
    <template v-else>
      <p id="auth-email-hint" class="text-body-secondary mt-3 mb-4">
        Для тестового входа подойдут masha@example.test и пароль recipehub-demo.
      </p>
      <p class="mb-0">Нет аккаунта? <RouterLink :to="{ name: 'register' }">Зарегистрироваться</RouterLink></p>
    </template>
  </section>
</template>

<style scoped>
.auth-panel {
  max-width: 28rem;
  padding: clamp(1.25rem, 4vw, 2rem);
}
</style>
