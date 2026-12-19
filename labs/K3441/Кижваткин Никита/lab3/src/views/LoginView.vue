<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AuthCard from '@/components/AuthCard.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ email: '', password: '' });
const error = ref('');
const validated = ref(false);
const sending = ref(false);

async function submit(event) {
  validated.value = true;
  error.value = '';
  if (!event.target.checkValidity()) return;

  sending.value = true;
  try {
    await auth.login({ email: form.email.trim(), password: form.password });
    const next = route.query.next;
    // Возвращаем только на внутренние адреса приложения.
    router.replace(typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : { name: 'profile' });
  } catch (e) {
    error.value = e.message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <AuthCard title="Вход" subtitle="Войдите, чтобы бронировать столики.">
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <form novalidate :class="{ 'was-validated': validated }" @submit.prevent="submit">
      <div class="mb-3">
        <label class="form-label" for="email">Email</label>
        <input id="email" v-model="form.email" class="form-control" type="email" autocomplete="email" required aria-describedby="email-error">
        <div id="email-error" class="invalid-feedback">Введите корректный email.</div>
      </div>
      <div class="mb-3">
        <label class="form-label" for="password">Пароль</label>
        <input id="password" v-model="form.password" class="form-control" type="password" autocomplete="current-password" minlength="6" required aria-describedby="password-error">
        <div id="password-error" class="invalid-feedback">Минимум 6 символов.</div>
      </div>
      <button class="btn btn-accent w-100" type="submit" :disabled="sending">Войти</button>
    </form>
    <template #footer>
      <p class="mb-0">Нет аккаунта? <RouterLink class="text-accent" :to="{ name: 'register' }">Зарегистрироваться</RouterLink></p>
    </template>
  </AuthCard>
</template>
