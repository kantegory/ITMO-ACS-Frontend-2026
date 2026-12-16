<script setup>
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import FormField from "../components/FormField.vue";
import TaskStatus from "../components/TaskStatus.vue";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
const route = useRoute(),
  router = useRouter();
const register = computed(() => route.path === "/register");
const form = reactive({
  email: "",
  password: "",
  firstname: "",
  lastname: "",
  role: "candidate",
  confirm: "",
});
const { authenticate, user } = useAuth();
const { loading, error, success, run } = useTask();
function submit() {
  run(async () => {
    if (register.value && form.password !== form.confirm)
      throw Error("Пароли не совпадают.");
    const payload = { email: form.email.trim(), password: form.password };
    if (register.value)
      Object.assign(payload, {
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        role: form.role,
      });
    await authenticate(payload, register.value);
    const next = route.query.next;
    const safe =
      typeof next === "string" &&
      next.startsWith("/") &&
      !next.startsWith("//") &&
      !next.includes("\\") &&
      !/^\/(login|register)([/?#]|$)/.test(next);
    await router.push(
      safe ? next : user.value.role === "employer" ? "/employer" : "/profile",
    );
  });
}
</script>
<template>
  <section class="card narrow">
    <h1>{{ register ? "Создать аккаунт" : "Войти в FinderJobs" }}</h1>
    <TaskStatus :loading="loading" :error="error" :success="success" />
    <form @submit.prevent="submit">
      <template v-if="register"
        ><div class="two-columns">
          <FormField
            v-model="form.firstname"
            name="firstname"
            label="Имя"
            autocomplete="given-name"
            required
          /><FormField
            v-model="form.lastname"
            name="lastname"
            label="Фамилия"
            autocomplete="family-name"
            required
          />
        </div>
        <label class="field" for="role"
          >Роль<select id="role" v-model="form.role">
            <option value="candidate">Соискатель</option>
            <option value="employer">Работодатель</option>
          </select></label
        ></template
      >
      <FormField
        v-model="form.email"
        name="email"
        label="Email"
        type="email"
        autocomplete="email"
        required
      />
      <FormField
        v-model="form.password"
        name="password"
        label="Пароль"
        type="password"
        :minlength="4"
        :autocomplete="register ? 'new-password' : 'current-password'"
        required
      />
      <FormField
        v-if="register"
        v-model="form.confirm"
        name="confirm"
        label="Повторите пароль"
        type="password"
        autocomplete="new-password"
        required
      />
      <button type="submit" :disabled="loading">
        {{ register ? "Зарегистрироваться" : "Войти" }}
      </button>
    </form>
    <p>
      <RouterLink
        :to="{ path: register ? '/login' : '/register', query: route.query }"
        >{{
          register ? "Уже есть аккаунт? Войти" : "Создать аккаунт"
        }}</RouterLink
      >
    </p>
  </section>
</template>
