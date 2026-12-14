<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { apiError } from "../services/api";
const router = useRouter();
const { signUp } = useAuth();
const form = ref({ name: "", email: "", password: "", role: "applicant" });
const error = ref("");
const loading = ref(false);
async function submit() {
  loading.value = true;
  error.value = "";
  try {
    const user = await signUp(form.value);
    await router.push(user.role === "employer" ? "/employer" : "/profile");
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
}
</script>
<template>
  <section class="auth-bg py-5">
    <div class="container">
      <div class="auth-card panel p-4 p-md-5 mx-auto">
        <span class="eyebrow">Начни карьеру</span>
        <h1 class="h2 fw-bold mt-2">Создать аккаунт</h1>
        <p class="text-secondary">Регистрация займёт всего пару минут.</p>
        <form class="mt-4" @submit.prevent="submit">
          <div class="mb-3">
            <label class="form-label" for="name">Имя</label
            ><input
              id="name"
              v-model.trim="form.name"
              class="form-control"
              autocomplete="name"
              minlength="2"
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label" for="email">Электронная почта</label
            ><input
              id="email"
              v-model.trim="form.email"
              class="form-control"
              type="email"
              autocomplete="email"
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label" for="password">Пароль</label
            ><input
              id="password"
              v-model="form.password"
              class="form-control"
              type="password"
              autocomplete="new-password"
              minlength="6"
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label" for="role">Я хочу</label
            ><select id="role" v-model="form.role" class="form-select">
              <option value="applicant">Найти работу</option>
              <option value="employer">Нанимать сотрудников</option>
            </select>
          </div>
          <p v-if="error" class="alert alert-danger" role="alert">
            {{ error }}
          </p>
          <button class="btn btn-primary w-100 py-2" :disabled="loading">
            {{ loading ? "Создаём аккаунт…" : "Зарегистрироваться" }}
          </button>
        </form>
        <p class="text-center mt-4 mb-0">
          Уже есть аккаунт? <RouterLink to="/login">Войти</RouterLink>
        </p>
      </div>
    </div>
  </section>
</template>
