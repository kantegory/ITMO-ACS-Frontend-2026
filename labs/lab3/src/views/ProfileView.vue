<script setup>
import { computed, onMounted, ref } from "vue";
import { useAuth } from "../composables/useAuth";
import { useJobs } from "../composables/useJobs";
import { useSavedJobs } from "../composables/useSavedJobs";
import { apiError, getApplications } from "../services/api";

const { user } = useAuth();
const { jobs, loadJobs } = useJobs();
const { savedIds } = useSavedJobs();
const applications = ref([]);
const error = ref("");
const loading = ref(true);
const savedJobs = computed(() =>
  jobs.value.filter((job) => savedIds.value.includes(String(job.id))),
);
const appliedJobs = computed(() =>
  applications.value
    .map((application) =>
      jobs.value.find((job) => String(job.id) === String(application.jobId)),
    )
    .filter(Boolean),
);
onMounted(async () => {
  try {
    await Promise.all([
      loadJobs(),
      getApplications({ userId: user.value.id }).then((data) => {
        applications.value = data;
      }),
    ]);
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="container py-5">
    <div class="profile-banner panel p-4 p-md-5 mb-4">
      <span class="eyebrow">Личный кабинет</span>
      <h1 class="h2 fw-bold mt-2">Привет, {{ user?.name }}!</h1>
      <p class="text-secondary mb-0">
        Здесь собраны сохранённые вакансии и ваши отклики.
      </p>
    </div>
    <p v-if="loading" role="status">Загружаем данные профиля…</p>
    <p v-if="error" class="alert alert-warning" role="alert">
      Не удалось загрузить данные: {{ error }}
    </p>
    <div class="row g-4">
      <section class="col-lg-6">
        <div class="panel p-4 h-100">
          <h2 class="h4 mb-3">
            Мои отклики
            <span class="badge text-bg-light">{{ applications.length }}</span>
          </h2>
          <p v-if="!loading && !appliedJobs.length" class="text-secondary">
            Пока нет откликов. Найдите подходящую вакансию в каталоге.
          </p>
          <ul
            v-else-if="appliedJobs.length"
            class="list-group list-group-flush"
          >
            <li
              v-for="job in appliedJobs"
              :key="job.id"
              class="list-group-item px-0"
            >
              <RouterLink :to="`/vacancies/${job.id}`">{{
                job.title
              }}</RouterLink><span class="d-block small text-secondary">{{
                job.company
              }}</span>
            </li>
          </ul>
        </div>
      </section>
      <section class="col-lg-6">
        <div class="panel p-4 h-100">
          <h2 class="h4 mb-3">
            Избранное
            <span class="badge text-bg-light">{{ savedJobs.length }}</span>
          </h2>
          <p v-if="!savedJobs.length" class="text-secondary">
            Сохраните понравившуюся вакансию значком закладки.
          </p>
          <ul v-else class="list-group list-group-flush">
            <li
              v-for="job in savedJobs"
              :key="job.id"
              class="list-group-item px-0"
            >
              <RouterLink :to="`/vacancies/${job.id}`">{{
                job.title
              }}</RouterLink><span class="d-block small text-secondary">{{
                job.company
              }}</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </section>
</template>
