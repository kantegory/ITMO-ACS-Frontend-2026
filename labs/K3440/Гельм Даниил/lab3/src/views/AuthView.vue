<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useApi } from '../composables/useApi.js';
import { useSession } from '../composables/useSession.js';

const props = defineProps({ register: Boolean });
const route = useRoute();
const router = useRouter();
const { post } = useApi();
const { signIn } = useSession();

const name = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const saving = ref(false);

async function submit() {
  error.value = '';

  if (props.register && !name.value) {
    error.value = 'Введите имя.';
    return;
  }

  const data = { email: email.value.trim().toLowerCase(), password: password.value };
  if (props.register) data.name = name.value;

  saving.value = true;
  try {
    const session = await post(props.register ? '/register' : '/login', data);
    signIn(session);
    const id = route.query.restaurant;
    await router.push(typeof id === 'string' && id
      ? { name: 'restaurant', params: { id } }
      : { name: 'profile' });
  } catch (requestError) {
    if (requestError.response?.status === 400) {
      error.value = props.register
        ? 'Проверьте данные. Возможно, аккаунт с такой почтой уже есть.'
        : 'Проверьте почту и пароль.';
    } else {
      error.value = 'Не удалось связаться с сервером.';
    }
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="col-sm-8 col-md-6 col-lg-5 bg-body border rounded-3 p-3 p-sm-4 mx-auto">
    <h1 class="h2">{{ register ? 'Регистрация' : 'Вход' }}</h1>
    <p class="text-body-secondary">Учебный режим. Используйте вымышленные данные.</p>
    <form @submit.prevent="submit">
      <div v-if="register" class="mb-3">
        <label for="name" class="form-label">Имя</label>
        <input id="name" v-model.trim="name" class="form-control" autocomplete="name" maxlength="60" required>
      </div>
      <div class="mb-3">
        <label for="email" class="form-label">Почта</label>
        <input id="email" v-model="email" type="email" class="form-control" autocomplete="email" required>
      </div>
      <div class="mb-3">
        <label for="password" class="form-label">Пароль</label>
        <input id="password" v-model="password" type="password" class="form-control" required
          :autocomplete="register ? 'new-password' : 'current-password'" :minlength="register ? 6 : undefined">
      </div>
      <p v-if="error" class="text-danger" role="alert">{{ error }}</p>
      <button type="submit" class="btn btn-primary w-100" :disabled="saving">
        {{ register ? 'Зарегистрироваться' : 'Войти' }}
      </button>
    </form>
    <p class="mt-3 mb-0">
      {{ register ? 'Уже есть аккаунт?' : 'Нет аккаунта?' }}
      <RouterLink :to="{ name: register ? 'login' : 'register', query: route.query }">
        {{ register ? 'Войти' : 'Зарегистрироваться' }}
      </RouterLink>
    </p>
  </section>
</template>
