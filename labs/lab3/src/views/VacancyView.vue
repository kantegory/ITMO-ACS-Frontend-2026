<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";
import {
  applyForJob,
  apiError,
  getApplications,
  getJob,
} from "../services/api";

const route = useRoute();
const router = useRouter();
const { user, isAuthenticated } = useAuth();
const job = ref(null);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const sending = ref(false);
const money = (amount) => `${Number(amount).toLocaleString("ru-RU")} ₽`;
onMounted(async () => {
  try {
    job.value = await getJob(route.params.id);
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
});
async function apply() {
  if (!isAuthenticated.value)
    return router.push({ path: "/login", query: { return: route.fullPath } });
  sending.value = true;
  notice.value = "";
  error.value = "";
  try {
    const applications = await getApplications({
      jobId: job.value.id,
      userId: user.value.id,
    });
    if (applications.length) {
      notice.value = "Вы уже откликались на эту вакансию.";
      return;
    }
    await applyForJob({
      jobId: Number(job.value.id),
      userId: user.value.id,
      createdAt: new Date().toISOString(),
    });
    notice.value = "Отклик успешно отправлен!";
  } catch (e) {
    error.value = apiError(e);
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <section class="container py-5">
    <RouterLink class="text-decoration-none" to="/">← Все вакансии</RouterLink>
    <p v-if="loading" class="mt-4" role="status">Загружаем вакансию…</p>
    <div
      v-else-if="error && !job"
      class="alert alert-warning mt-4"
      role="alert"
    >
      Вакансия не найдена или API недоступен: {{ error }}
    </div>
    <article v-else-if="job" class="panel p-4 p-md-5 mt-4">
      <div class="logo-box mb-3">{{ job.company?.charAt(0) }}</div>
      <p class="eyebrow mb-2">{{ job.company }}</p>
      <h1 class="display-6 fw-bold">{{ job.title }}</h1>
      <p class="h4 text-primary my-3">
        {{ money(job.salary) }} <span class="fs-6 text-secondary">в месяц</span>
      </p>
      <p class="text-secondary">
        {{ job.location }} · {{ job.format }} · {{ job.experience }}
      </p>
      <hr />
      <h2 class="h5">О вакансии</h2>
      <p class="description">{{ job.description }}</p>
      <p v-if="notice" class="alert alert-success" role="status">
        {{ notice }}
      </p>
      <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <button
        v-if="user?.role !== 'employer'"
        class="btn btn-primary btn-lg mt-2"
        :disabled="sending"
        @click="apply"
      >
        {{ sending ? "Отправляем…" : "Откликнуться" }}
      </button>
      <RouterLink v-else class="btn btn-outline-primary mt-2" to="/employer">
        Открыть кабинет работодателя
      </RouterLink>
    </article>
  </section>
</template>
