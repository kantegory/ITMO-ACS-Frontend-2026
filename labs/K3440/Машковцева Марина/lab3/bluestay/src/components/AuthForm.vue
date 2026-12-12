<script setup>
import { reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
const props = defineProps({ registration: Boolean })
const route = useRoute()
const { auth, pending, error, submit } = useAuth()
const form = reactive({ name: '', email: '', password: '', confirmation: '' })
const mismatch = computed(() => props.registration && form.password !== form.confirmation)
function handleSubmit() {
  if (mismatch.value || (props.registration && !form.name.trim())) return
  return submit(() => props.registration
    ? auth.register(form.name.trim(), form.email.trim(), form.password)
    : auth.login(form.email.trim(), form.password))
}
</script>
<template>
  <section class="auth-section">
    <div class="auth-card">
      <h1>{{ registration ? 'Регистрация' : 'Вход в аккаунт' }}</h1>
      <p class="auth-description">{{ registration ? 'Создайте аккаунт, чтобы связываться с владельцами жилья.' : 'Войдите, чтобы продолжить работу с BlueStay.' }}</p>
      <form @submit.prevent="handleSubmit">
        <div v-if="registration" class="mb-3">
          <label for="auth-name" class="form-label">Имя</label>
          <input id="auth-name" v-model.trim="form.name" class="form-control" autocomplete="name" required />
        </div>
        <div class="mb-3">
          <label for="auth-email" class="form-label">Электронная почта</label>
          <input id="auth-email" v-model.trim="form.email" type="email" class="form-control" autocomplete="email" required />
        </div>
        <div class="mb-3">
          <label for="auth-password" class="form-label">Пароль</label>
          <input id="auth-password" v-model="form.password" type="password" class="form-control" :autocomplete="registration ? 'new-password' : 'current-password'" :minlength="registration ? 6 : undefined" required />
        </div>
        <div v-if="registration" class="mb-3">
          <label for="auth-confirmation" class="form-label">Повторите пароль</label>
          <input id="auth-confirmation" v-model="form.confirmation" type="password" class="form-control" autocomplete="new-password" required />
          <p v-if="form.confirmation && mismatch" class="text-danger mt-2" role="alert">Пароли не совпадают.</p>
        </div>
        <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
        <button class="btn btn-primary w-100" :disabled="pending || mismatch" type="submit">{{ pending ? 'Подождите...' : registration ? 'Зарегистрироваться' : 'Войти' }}</button>
      </form>
      <p class="auth-footer">
        {{ registration ? 'Уже есть аккаунт?' : 'Нет аккаунта?' }}
        <RouterLink :to="{ name: registration ? 'login' : 'register', query: route.query }">{{ registration ? 'Войти' : 'Зарегистрироваться' }}</RouterLink>
      </p>
    </div>
  </section>
</template>
