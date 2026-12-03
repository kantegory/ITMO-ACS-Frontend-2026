<template>
  <base-layout>
    <div class="container py-3">
      <section class="card auth-card shadow-sm p-4 bg-white" aria-labelledby="reg-heading">
        <div class="text-center mb-4">
          <div class="d-inline-flex align-items-center justify-content-center bg-danger-subtle text-danger rounded-circle p-3 mb-2">
            <svg class="icon-xl" aria-hidden="true">
              <use xlink:href="#person" />
            </svg>
          </div>
          <h1 id="reg-heading" class="h3 fw-bold">Создание аккаунта</h1>
          <p class="text-muted small">
            Присоединяйтесь к кулинарному блогу: делитесь рецептами и находите единомышленников
          </p>
        </div>

        <div v-if="errorMsg" class="alert alert-danger" role="alert" aria-live="assertive">
          {{ errorMsg }}
        </div>

        <form
          ref="formRef"
          :class="['needs-validation', { 'was-validated': validated }]"
          novalidate
          aria-label="Форма регистрации"
          @submit.prevent="handleRegister"
        >
          <div class="row g-2 mb-3">
            <div class="col-md-6">
              <label for="reg-firstname" class="form-label">
                Имя <span class="text-danger" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-firstname"
                v-model.trim="form.firstName"
                type="text"
                class="form-control"
                placeholder="Иван"
                required
                aria-required="true"
              />
              <div class="invalid-feedback">Укажите имя.</div>
            </div>
            <div class="col-md-6">
              <label for="reg-lastname" class="form-label">
                Фамилия <span class="text-danger" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-lastname"
                v-model.trim="form.lastName"
                type="text"
                class="form-control"
                placeholder="Смирнов"
                required
                aria-required="true"
              />
              <div class="invalid-feedback">Укажите фамилию.</div>
            </div>
          </div>

          <div class="mb-3">
            <label for="reg-username" class="form-label">
              Никнейм шефа <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-group">
              <span class="input-group-text bg-light" id="at-addon">@</span>
              <input
                id="reg-username"
                v-model.trim="form.username"
                type="text"
                class="form-control"
                placeholder="ivan_chef"
                required
                aria-required="true"
                aria-describedby="at-addon"
              />
              <div class="invalid-feedback">Выберите уникальный логин.</div>
            </div>
          </div>

          <div class="mb-3">
            <label for="reg-email" class="form-label">
              Электронная почта <span class="text-danger" aria-hidden="true">*</span>
            </label>
            <div class="input-group">
              <span class="input-group-text bg-light" id="reg-email-icon">
                <svg class="icon text-muted" aria-hidden="true">
                  <use xlink:href="#envelope" />
                </svg>
              </span>
              <input
                id="reg-email"
                v-model.trim="form.email"
                type="email"
                class="form-control"
                placeholder="ivan.smirnov@example.com"
                required
                aria-required="true"
                aria-describedby="reg-email-icon"
              />
              <div class="invalid-feedback">Введите действующий email.</div>
            </div>
          </div>

          <div class="row g-2 mb-3">
            <div class="col-md-6">
              <label for="reg-password" class="form-label">
                Пароль <span class="text-danger" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-password"
                v-model="form.password"
                type="password"
                class="form-control"
                minlength="6"
                placeholder="Минимум 6 знаков"
                required
                aria-required="true"
              />
              <div class="invalid-feedback">Не менее 6 символов.</div>
            </div>
            <div class="col-md-6">
              <label for="reg-confirm-password" class="form-label">
                Повторите пароль <span class="text-danger" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-confirm-password"
                ref="confirmInputRef"
                v-model="form.confirmPassword"
                type="password"
                class="form-control"
                minlength="6"
                placeholder="Повтор пароля"
                required
                aria-required="true"
              />
              <div class="invalid-feedback">Пароли должны совпадать.</div>
            </div>
          </div>

          <div class="mb-3 form-check">
            <input
              id="reg-terms"
              v-model="form.terms"
              type="checkbox"
              class="form-check-input"
              required
              aria-required="true"
            />
            <label class="form-check-label small text-secondary" for="reg-terms">
              Я соглашаюсь с правилами сообщества и обработкой персональных данных
            </label>
            <div class="invalid-feedback">Необходимо согласие с правилами.</div>
          </div>

          <button type="submit" class="btn btn-danger w-100 py-2 fw-semibold" :disabled="loading">
            <span
              v-if="loading"
              class="spinner-border spinner-border-sm me-1"
              role="status"
              aria-hidden="true"
            ></span>
            {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
          </button>
        </form>

        <div class="text-center mt-4 pt-3 border-top">
          <span class="small text-muted">Уже зарегистрированы?</span>
          <router-link
            :to="{ name: 'login' }"
            class="small text-danger fw-semibold text-decoration-none ms-1"
          >
            Войти в аккаунт
          </router-link>
        </div>
      </section>
    </div>
  </base-layout>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseLayout from '@/layouts/BaseLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref(null)
const confirmInputRef = ref(null)
const validated = ref(false)
const loading = ref(false)
const errorMsg = ref('')

const form = reactive({
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  terms: true
})

async function handleRegister() {
  validated.value = true
  errorMsg.value = ''

  if (confirmInputRef.value) {
    if (form.password !== form.confirmPassword) {
      confirmInputRef.value.setCustomValidity('Пароли не совпадают')
    } else {
      confirmInputRef.value.setCustomValidity('')
    }
  }

  if (!formRef.value?.checkValidity()) return

  loading.value = true
  try {
    const fullName = `${form.firstName} ${form.lastName}`.trim() || form.username || form.email
    await authStore.register({
      email: form.email,
      password: form.password,
      name: fullName,
      username: form.username || form.email.split('@')[0],
      bio: 'Кулинарный энтузиаст'
    })
    router.push({ name: 'profile' })
  } catch (err) {
    errorMsg.value = 'Пользователь с таким email уже существует или введены некорректные данные.'
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>
