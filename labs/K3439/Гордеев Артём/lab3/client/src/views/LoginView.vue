<template>
  <base-layout>
    <div class="container py-3">
      <section class="card auth-card shadow-sm p-4 bg-white" aria-labelledby="login-heading">
        <div class="text-center mb-4">
          <div class="d-inline-flex align-items-center justify-content-center bg-danger-subtle text-danger rounded-circle p-3 mb-2">
            <svg class="icon-xl" aria-hidden="true">
              <use xlink:href="#person" />
            </svg>
          </div>
          <h1 id="login-heading" class="h3 fw-bold">Авторизация</h1>
          <p class="text-muted small">
            Войдите в свой аккаунт для сохранения рецептов и публикации блюд
          </p>
        </div>

        <div v-if="errorMsg" class="alert alert-danger" role="alert" aria-live="assertive">
          {{ errorMsg }}
        </div>

        <form
          ref="formRef"
          :class="['needs-validation', { 'was-validated': validated }]"
          novalidate
          aria-label="Форма авторизации"
          @submit.prevent="handleLogin"
        >
          <div class="mb-3">
            <label for="login-email" class="form-label">
              Электронная почта <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-group">
              <span class="input-group-text bg-light" id="email-icon">
                <svg class="icon text-muted" aria-hidden="true">
                  <use xlink:href="#envelope" />
                </svg>
              </span>
              <input
                id="login-email"
                v-model.trim="email"
                type="email"
                class="form-control"
                placeholder="chef@example.com"
                required
                aria-required="true"
                aria-describedby="email-icon email-feedback"
              />
              <div class="invalid-feedback" id="email-feedback">
                Пожалуйста, введите корректный адрес почты.
              </div>
            </div>
          </div>

          <div class="mb-3">
            <label for="login-password" class="form-label">
              Пароль <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-group">
              <span class="input-group-text bg-light" id="password-icon">
                <svg class="icon text-muted" aria-hidden="true">
                  <use xlink:href="#key" />
                </svg>
              </span>
              <input
                id="login-password"
                v-model="password"
                type="password"
                class="form-control"
                placeholder="••••••••"
                required
                aria-required="true"
                aria-describedby="password-icon password-feedback"
              />
              <div class="invalid-feedback" id="password-feedback">
                Пожалуйста, укажите ваш пароль.
              </div>
            </div>
          </div>

          <div class="mb-3 form-check">
            <input id="remember-me" v-model="rememberMe" type="checkbox" class="form-check-input" />
            <label class="form-check-label small text-secondary" for="remember-me">
              Запомнить меня на этом устройстве
            </label>
          </div>

          <button type="submit" class="btn btn-danger w-100 py-2 fw-semibold" :disabled="loading">
            <span
              v-if="loading"
              class="spinner-border spinner-border-sm me-1"
              role="status"
              aria-hidden="true"
            ></span>
            {{ loading ? 'Вход...' : 'Войти в аккаунт' }}
          </button>
        </form>

        <div class="text-center mt-4 pt-3 border-top">
          <span class="small text-muted">Еще нет аккаунта?</span>
          <router-link
            :to="{ name: 'register' }"
            class="small text-danger fw-semibold text-decoration-none ms-1"
          >
            Зарегистрироваться
          </router-link>
        </div>
      </section>
    </div>
  </base-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseLayout from '@/layouts/BaseLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref(null)
const email = ref('')
const password = ref('')
const rememberMe = ref(true)
const validated = ref(false)
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  validated.value = true
  errorMsg.value = ''

  if (!formRef.value?.checkValidity()) return

  loading.value = true
  try {
    await authStore.login({ email: email.value, password: password.value })
    router.push({ name: 'profile' })
  } catch (err) {
    errorMsg.value = 'Неверный адрес электронной почты или пароль. Попробуйте еще раз.'
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>
