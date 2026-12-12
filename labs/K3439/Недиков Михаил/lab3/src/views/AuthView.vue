<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import { useSession } from '../composables/useSession.js';
import { afterAuth, catalogLink } from '../navigation.js';

const props = defineProps({ register: Boolean });
const route = useRoute();
const router = useRouter();
const { signIn } = useSession();
const name = ref('');
const email = ref('');
const password = ref('');
const nameInput = useTemplateRef('nameInput');
const error = ref('');
const pending = ref(false);
const submitLabel = computed(() => props.register ? 'Зарегистрироваться' : 'Войти');
const switchLink = computed(() => ({
  name: props.register ? 'login' : 'register',
  query: { restaurant: route.query.restaurant },
}));

async function submit() {
  if (pending.value) return;
  const credentials = { email: email.value.trim(), password: password.value };
  if (props.register) {
    credentials.name = name.value.trim();
    if (credentials.name.length < 2) {
      error.value = 'Введите имя из двух или более символов.';
      nameInput.value.focus();
      return;
    }
  }

  const authRoute = route.name;
  const target = afterAuth(route.query.restaurant);
  pending.value = true;
  error.value = '';
  try {
    await signIn(credentials, props.register);
    if (router.currentRoute.value.name === authRoute) await router.replace(target);
  } catch (failure) {
    error.value = failure.message;
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-layout">
      <section class="auth-panel" aria-labelledby="auth-title">
        <RouterLink class="text-link back-link" :to="catalogLink"><AppIcon name="left" /> К ресторанам</RouterLink>
        <h1 id="auth-title">{{ register ? 'Создайте аккаунт' : 'С возвращением' }}</h1>
        <p class="auth-intro">
          {{ register ? 'Бронируйте столики и храните историю визитов в одном месте.'
            : 'Войдите, чтобы бронировать столики и управлять своими визитами.' }}
        </p>
        <form class="auth-form" @submit.prevent="submit" @input="error = ''">
          <div v-if="register">
            <label class="form-label" for="name">Имя</label>
            <input id="name" ref="nameInput" v-model="name" class="form-control" autocomplete="given-name"
                   required minlength="2" maxlength="60">
          </div>
          <div>
            <label class="form-label" for="email">Электронная почта</label>
            <input id="email" v-model="email" class="form-control" type="email" autocomplete="email" required maxlength="120">
          </div>
          <div>
            <label class="form-label" for="password">Пароль</label>
            <input id="password" v-model="password" class="form-control" type="password"
                   :autocomplete="register ? 'new-password' : 'current-password'" required
                   :minlength="register ? 8 : undefined" maxlength="128"
                   :aria-describedby="register ? 'password-hint' : undefined">
            <div v-if="register" id="password-hint" class="form-text">Минимум 8 символов.</div>
          </div>
          <p v-if="error" class="form-message" role="alert">{{ error }}</p>
          <button class="btn btn-olive w-100" type="submit" :disabled="pending">{{ submitLabel }}</button>
        </form>
        <p class="auth-switch">
          {{ register ? 'Уже есть аккаунт?' : 'Впервые у нас?' }}
          <RouterLink class="text-link" :to="switchLink">{{ register ? 'Войти' : 'Зарегистрироваться' }}</RouterLink>
        </p>
      </section>
      <div class="auth-photo" aria-hidden="true"></div>
    </div>
  </div>
</template>
