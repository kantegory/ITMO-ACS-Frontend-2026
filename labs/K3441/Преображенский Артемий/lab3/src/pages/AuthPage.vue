<script setup>
import { computed, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api } from '../api.js';
import { safeReturnTo } from '../router.js';
import { useRequest } from '../composables/useRequest.js';

const route = useRoute();
const router = useRouter();
const register = computed(() => route.path === '/register');
const destination = computed(() => safeReturnTo(route.query.returnTo));
const { loading, error, errorElement, run } = useRequest();
const form = ref(null);
const fields = reactive({
  full_name: '',
  email: '',
  phone: '',
  password: '',
  password_confirm: '',
});
function validate() {
  if (!register.value) return;
  form.value.elements.full_name.setCustomValidity(
    fields.full_name ? '' : 'Укажите имя и фамилию.',
  );
  form.value.elements.password_confirm.setCustomValidity(
    fields.password_confirm === fields.password ? '' : 'Пароли не совпадают.',
  );

}
async function submit() {
  validate();
  if (!form.value.reportValidity()) return;
  const success = await run(async () => {
    const credentials = { email: fields.email, password: fields.password };
    if (register.value)
      await api.register({
        ...credentials,
        full_name: fields.full_name,
        phone: fields.phone,
      });
    else await api.login(credentials);
  });
  if (success) router.push(destination.value);
}
</script>

<template>
  <div class="row g-5 align-items-center">
    <section class="col-lg-6" aria-labelledby="auth-title">
      <h1 id="auth-title">{{ register ? 'Регистрация' : 'Вход' }}</h1>
      <form ref="form" :aria-busy="loading" @submit.prevent="submit" @input="validate">
        <div v-if="register" class="mb-3">
          <label class="form-label" for="auth-name">Имя и фамилия</label>
          <input
            id="auth-name"
            v-model.trim="fields.full_name"
            name="full_name"
            class="form-control"
            autocomplete="name"
            maxlength="100"
            :disabled="loading"
            required
          />
        </div>
        <div class="mb-3">
          <label class="form-label" for="auth-email">Электронная почта</label>
          <input
            id="auth-email"
            v-model.trim="fields.email"
            name="email"
            class="form-control"
            type="email"
            autocomplete="email"
            placeholder="mail@example.com"
            :disabled="loading"
            required
          />
        </div>
        <div v-if="register" class="mb-3">
          <label class="form-label" for="auth-phone">Телефон (необязательно)</label>
          <input
            id="auth-phone"
            v-model.trim="fields.phone"
            name="phone"
            class="form-control"
            type="tel"
            autocomplete="tel"
            placeholder="+7 900 000-00-00"
            minlength="6"
            maxlength="32"
            :disabled="loading"
          />
        </div>
        <div class="row g-3 mb-4">
          <div :class="register ? 'col-sm-6' : 'col-12'">
            <label class="form-label" for="auth-password">Пароль</label>
            <input
              id="auth-password"
              v-model="fields.password"
              name="password"
              class="form-control"
              type="password"
              :autocomplete="register ? 'new-password' : 'current-password'"
              minlength="8"
              aria-describedby="password-help"
              :disabled="loading"
              required
            />
            <p id="password-help" class="form-text">Не менее 8 символов.</p>
          </div>
          <div v-if="register" class="col-sm-6">
            <label class="form-label" for="auth-confirm">Повторите пароль</label>
            <input
              id="auth-confirm"
              v-model="fields.password_confirm"
              name="password_confirm"
              class="form-control"
              type="password"
              autocomplete="new-password"
              minlength="8"
              :disabled="loading"
              required
            />
          </div>
        </div>
        <button class="btn btn-primary w-100" type="submit" :disabled="loading">
          {{
            loading
              ? register
                ? 'Создаем аккаунт...'
                : 'Входим...'
              : register
                ? 'Создать аккаунт'
                : 'Войти'
          }}
        </button>
        <p v-if="error" ref="errorElement" class="text-danger mt-3 mb-0" role="alert" tabindex="-1">
          {{ error }}
        </p>
      </form>
      <p class="mt-4">
        {{ register ? 'Уже есть аккаунт?' : 'Еще нет аккаунта?' }}
        <RouterLink
          :to="{ path: register ? '/login' : '/register', query: { returnTo: destination } }"
          >{{ register ? 'Войти' : 'Зарегистрироваться' }}</RouterLink
        >
      </p>
    </section>
    <aside class="col-lg-6 d-none d-lg-block">
      <img
        class="img-fluid rounded-4"
        src="/images/marcellis.jpg"
        width="1600"
        height="1752"
        alt="Интерьер ресторана Марчеллис"
      />
    </aside>
  </div>
</template>
