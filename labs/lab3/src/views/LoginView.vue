<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { apiError } from "../services/api";
const route = useRoute();
const router = useRouter();
const { signIn } = useAuth();
const form = ref({ email: "", password: "" });
const error = ref("");
const loading = ref(false);
async function submit() {
  loading.value = true;
  error.value = "";
  try {
    const user = await signIn(form.value);
    await router.push(
      route.query.return ||
        (user.role === "employer" ? "/employer" : "/profile"),
    );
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
        <span class="eyebrow">С возвращением</span>
        <h1 class="h2 fw-bold mt-2">Войти в Careerly</h1>
        <p class="text-secondary">
          Войдите, чтобы сохранить вакансии и откликаться.
        </p>
        <form class="mt-4" @submit.prevent="submit">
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
              autocomplete="current-password"
              required
            />
          </div>
          <p v-if="error" class="alert alert-danger" role="alert">
            {{ error }}
          </p>
          <button class="btn btn-primary w-100 py-2" :disabled="loading">
            {{ loading ? "Входим…" : "Войти" }}
          </button>
        </form>
        <p class="text-center mt-4 mb-0">
          Нет аккаунта?
          <RouterLink to="/register">Зарегистрироваться</RouterLink>
        </p>
      </div>
    </div>
  </section>
</template>
