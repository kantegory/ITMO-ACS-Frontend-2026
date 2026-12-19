<script setup>
import { reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import AuthCard from '@/components/AuthCard.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({ name: '', email: '', phone: '', password: '', password2: '' });
const error = ref('');
const validated = ref(false);
const sending = ref(false);
const password2Input = ref(null);

// Несовпадение сообщаем браузеру, чтобы поле стало :invalid и подсветилось красным.
watch(() => [form.password, form.password2], () => {
  password2Input.value?.setCustomValidity(form.password === form.password2 ? '' : 'mismatch');
});

async function submit(event) {
  validated.value = true;
  error.value = '';
  if (!event.target.checkValidity()) return;

  sending.value = true;
  try {
    await auth.register({
      name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password,
    });
    router.replace({ name: 'profile' });
  } catch (e) {
    error.value = e.message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <AuthCard title="Регистрация" subtitle="Создайте аккаунт за полминуты.">
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <form novalidate :class="{ 'was-validated': validated }" @submit.prevent="submit">
      <div class="mb-3">
        <label class="form-label" for="name">Имя</label>
        <input id="name" v-model="form.name" class="form-control" autocomplete="name" required>
        <div class="invalid-feedback">Укажите имя.</div>
      </div>
      <div class="mb-3">
        <label class="form-label" for="email">Email</label>
        <input id="email" v-model="form.email" class="form-control" type="email" autocomplete="email" required>
        <div class="invalid-feedback">Введите корректный email.</div>
      </div>
      <div class="mb-3">
        <label class="form-label" for="phone">Телефон</label>
        <input id="phone" v-model="form.phone" class="form-control" type="tel" autocomplete="tel" placeholder="+79990000000" pattern="\+?[0-9\s\-()]{10,18}">
        <div class="invalid-feedback">Некорректный номер телефона.</div>
      </div>
      <div class="row g-2 mb-3">
        <div class="col-sm-6">
          <label class="form-label" for="password">Пароль</label>
          <input id="password" v-model="form.password" class="form-control" type="password" autocomplete="new-password" minlength="6" required>
          <div class="invalid-feedback">Минимум 6 символов.</div>
        </div>
        <div class="col-sm-6">
          <label class="form-label" for="password2">Повторите пароль</label>
          <input
            id="password2"
            ref="password2Input"
            v-model="form.password2"
            class="form-control"
            type="password"
            autocomplete="new-password"
            required
          >
          <div class="invalid-feedback">Пароли не совпадают.</div>
        </div>
      </div>
      <button class="btn btn-accent w-100" type="submit" :disabled="sending">Создать аккаунт</button>
    </form>
    <template #footer>
      <p class="mb-0">Уже есть аккаунт? <RouterLink class="text-accent" :to="{ name: 'login' }">Войти</RouterLink></p>
    </template>
  </AuthCard>
</template>
