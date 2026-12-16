<script setup>
import {computed, ref} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {signIn, signUp} from '../composables/useAuth';
import {getErrorMessage} from '../composables/useApi';

const props = defineProps({mode: {type: String, default: 'login'}});
const route = useRoute();
const router = useRouter();
const name = ref('');
const email = ref('');
const phone = ref('');
const password = ref('');
const password2 = ref('');
const agree = ref(false);
const remember = ref(false);
const error = ref('');
const submitting = ref(false);
const showValidation = ref(false);
const registering = computed(() => props.mode === 'register');
const password2Feedback = computed(() => password2.value && password2.value !== password.value
    ? 'Пароли не совпадают.' : 'Повторите пароль.');

function updateConfirmation(event) {
  if (!registering.value) return;
  const confirmation = event?.target?.id === 'reg-password2'
      ? event.target : document.getElementById('reg-password2');
  if (!confirmation) return;
  confirmation.setCustomValidity(confirmation.value && confirmation.value !== password.value
      ? 'Пароли не совпадают.' : '');
}

function handleInput(event) {
  error.value = '';
  updateConfirmation(event);
}

async function submit(event) {
  error.value = '';
  showValidation.value = true;
  const confirmation = event.currentTarget.elements.namedItem('password2');
  if (confirmation) {
    confirmation.setCustomValidity(password2.value && password2.value !== password.value
        ? 'Пароли не совпадают.' : '');
  }
  if (!event.currentTarget.checkValidity()) {
    error.value = 'Проверьте отмеченные поля.';
    event.currentTarget.querySelector(':invalid')?.focus();
    return;
  }
  submitting.value = true;
  try {
    if (registering.value) await signUp({
      name: name.value.trim(),
      email: email.value,
      password: password.value,
      phone: phone.value
    });
    else await signIn({email: email.value, password: password.value}, remember.value);
    router.push(route.query.next || '/cabinet');
  } catch (reason) {
    error.value = getErrorMessage(reason);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main id="main-content" class="container auth-page" tabindex="-1">
    <section class="card auth-card">
      <div class="card-body p-4 p-md-5">
        <h1 class="h3 mb-1 fw-bold text-center">{{ registering ? 'Создать аккаунт' : 'Вход в аккаунт' }}</h1>
        <p class="text-muted text-center mb-4">
          {{ registering ? 'Присоединяйтесь к Аренде жилья' : 'Рады видеть вас снова' }}</p>
        <form novalidate :class="{ 'was-validated': showValidation }" @submit.prevent="submit" @input="handleInput">
          <p v-if="error" class="form-error text-danger mb-2" role="alert">{{ error }}</p>
          <div v-if="registering" class="mb-3">
            <label for="reg-name" class="form-label">Имя</label>
            <input id="reg-name" v-model="name" class="form-control form-control-lg" name="name" type="text"
                   placeholder="Иван Иванов" required autocomplete="name" aria-describedby="reg-name-error">
            <div class="invalid-feedback" id="reg-name-error">Введите имя.</div>
          </div>
          <div class="mb-3">
            <label :for="registering ? 'reg-email' : 'login-email'" class="form-label">Email</label>
            <input :id="registering ? 'reg-email' : 'login-email'" v-model="email" class="form-control form-control-lg"
                   name="email" type="email" placeholder="you@example.com" required
                   :autocomplete="registering ? 'email' : 'username'"
                   :aria-describedby="registering ? 'reg-email-error' : 'login-email-error'">
            <div class="invalid-feedback" :id="registering ? 'reg-email-error' : 'login-email-error'">Введите корректный
              email.
            </div>
          </div>
          <div v-if="registering" class="mb-3">
            <label for="reg-phone" class="form-label">Телефон</label>
            <input id="reg-phone" v-model="phone" class="form-control form-control-lg" name="phone" type="tel"
                   placeholder="+7 (999) 000-00-00" required autocomplete="tel" aria-describedby="reg-phone-error">
            <div class="invalid-feedback" id="reg-phone-error">Введите телефон.</div>
          </div>
          <div class="mb-3">
            <label :for="registering ? 'reg-password' : 'login-password'" class="form-label">Пароль</label>
            <input :id="registering ? 'reg-password' : 'login-password'" v-model="password"
                   class="form-control form-control-lg" name="password" type="password" placeholder="••••••••"
                   minlength="6" required :autocomplete="registering ? 'new-password' : 'current-password'"
                   :aria-describedby="registering ? 'reg-password-error' : 'login-password-error'">
            <div class="invalid-feedback" :id="registering ? 'reg-password-error' : 'login-password-error'">Минимум 6
              символов.
            </div>
          </div>
          <div v-if="registering" class="mb-3">
            <label for="reg-password2" class="form-label">Повторите пароль</label>
            <input id="reg-password2" v-model="password2" class="form-control form-control-lg" name="password2"
                   type="password" minlength="6" required autocomplete="new-password"
                   aria-describedby="reg-password2-error">
            <div class="invalid-feedback" id="reg-password2-error">{{ password2Feedback }}</div>
          </div>
          <div v-if="registering" class="form-check mb-3">
            <input id="agree" v-model="agree" class="form-check-input" type="checkbox" required
                   aria-describedby="agree-error">
            <svg class="icon checkbox-mark" aria-hidden="true" focusable="false">
              <use href="/assets/icons.svg#check"></use>
            </svg>
            <label class="form-check-label small" for="agree">Я подтверждаю, что использую учебный сервис</label>
            <div class="invalid-feedback" id="agree-error">Подтвердите согласие.</div>
          </div>
          <div v-else class="form-check mb-3">
            <input id="remember" v-model="remember" class="form-check-input" type="checkbox">
            <svg class="icon checkbox-mark" aria-hidden="true" focusable="false">
              <use href="/assets/icons.svg#check"></use>
            </svg>
            <label class="form-check-label small" for="remember">Запомнить меня</label>
          </div>
          <button class="btn btn-primary btn-lg w-100" type="submit" :disabled="submitting">
            {{ registering ? 'Зарегистрироваться' : 'Войти' }}
          </button>
        </form>
        <hr class="my-4">
        <p v-if="registering" class="text-center mb-0">Уже есть аккаунт?
          <RouterLink class="fw-semibold text-decoration-none" to="/login">Войти</RouterLink>
        </p>
        <p v-else class="text-center mb-0">Нет аккаунта?
          <RouterLink class="fw-semibold text-decoration-none" to="/register">Зарегистрироваться</RouterLink>
        </p>
      </div>
    </section>
  </main>
</template>
