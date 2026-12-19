<script setup>
import { ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import FormField from '../components/FormField.vue'
import { useAuth } from '../composables/useAuth'
import { useRequest } from '../composables/useRequest'

const props = defineProps({ registering: Boolean })
const router = useRouter()
const { authenticate } = useAuth()
const { busy, error, run } = useRequest()
const prefix = props.registering ? 'reg' : 'login'
const name = ref('')
const phone = ref('')
const email = ref('')
const password = ref('')
const repeat = ref('')
const submitted = ref(false)
const errors = computed(() => {
  const issues = {}
  if (!submitted.value) return issues
  if (props.registering && !name.value.trim()) issues.name = 'Введите имя'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) issues.email = 'Введите корректный email'
  if (!password.value) issues.password = 'Введите пароль'
  else if (props.registering && password.value.length < 8) issues.password = 'Пароль должен быть не короче 8 символов'
  if (props.registering && (!repeat.value || repeat.value !== password.value)) issues.repeat = 'Пароли не совпадают'
  return issues
})

async function submit(event) {
  const form = event.target
  submitted.value = true
  error.value = ''
  if (Object.keys(errors.value).length) {
    await nextTick()
    form.querySelector('.is-invalid')?.focus()
    return
  }
  run(async () => {
    const data = { email: email.value.trim(), password: password.value }
    if (props.registering) Object.assign(data, { name: name.value.trim(), phone: phone.value.trim() })
    await authenticate(data, props.registering)
    await router.replace('/profile')
  })
}
</script>

<template>
  <section class="mx-auto" style="max-width: 440px">
    <h1 class="h2 mb-4">{{ registering ? 'Регистрация' : 'Вход' }}</h1>
    <p v-if="error" role="alert" class="alert alert-danger">{{ error }}</p>
    <form :id="registering ? 'register-form' : 'login-form'" novalidate @submit.prevent="submit">
      <p class="text-muted">Обязательные поля отмечены звёздочкой (*).</p>
      <FormField v-if="registering" id="reg-name" v-model="name" label="Имя" autocomplete="name" :error="errors.name" />
      <FormField :id="prefix + '-email'" v-model="email" label="Email" type="email" autocomplete="email" :error="errors.email" />
      <FormField v-if="registering" id="reg-phone" v-model="phone" label="Телефон (необязательно)" type="tel" autocomplete="tel" optional />
      <FormField :id="prefix + '-password'" v-model="password" label="Пароль" type="password"
        :autocomplete="registering ? 'new-password' : 'current-password'" :error="errors.password"
        :hint="registering ? 'Не короче 8 символов' : ''" />
      <FormField v-if="registering" id="reg-password2" v-model="repeat" type="password"
        label="Повторите пароль" autocomplete="new-password" :error="errors.repeat" />
      <button class="btn btn-primary w-100" type="submit" :disabled="busy">
        {{ registering ? 'Зарегистрироваться' : 'Войти' }}
      </button>
    </form>
    <p class="mt-3" v-if="registering">Уже есть аккаунт? <RouterLink to="/login">Войти</RouterLink></p>
    <p class="mt-3" v-else>Нет аккаунта? <RouterLink to="/register">Зарегистрироваться</RouterLink></p>
  </section>
</template>
