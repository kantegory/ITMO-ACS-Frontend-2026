<script setup>
import { computed, onMounted, ref } from "vue";
import { useAuth } from "../composables/useAuth";
import { apiError, createJob, getApplications, getJobs } from "../services/api";

const { user } = useAuth();
const jobs = ref([]);
const applications = ref([]);
const error = ref("");
const loading = ref(true);
const saving = ref(false);
const success = ref("");
const form = ref({
  title: "",
  company: "",
  industry: "it",
  format: "Удалённо",
  experience: "Без опыта",
  salary: "",
  location: "",
  description: "",
});
const myJobs = computed(() =>
  jobs.value.filter(
    (job) =>
      String(job.userId) === String(user.value.id) ||
      job.company === form.value.company,
  ),
);
function countFor(jobId) {
  return applications.value.filter(
    (application) => String(application.jobId) === String(jobId),
  ).length;
}
async function load() {
  try {
    [jobs.value, applications.value] = await Promise.all([
      getJobs(),
      getApplications(),
    ]);
    if (!form.value.company) form.value.company = user.value?.name || "";
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
}
async function submit() {
  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    await createJob({
      ...form.value,
      salary: Number(form.value.salary),
      userId: user.value.id,
    });
    form.value = { ...form.value, title: "", description: "", salary: "" };
    success.value = "Вакансия опубликована.";
    await load();
  } catch (e) {
    error.value = apiError(e);
  } finally {
    saving.value = false;
  }
}
onMounted(load);
</script>

<template>
  <section class="container py-5">
    <div class="profile-banner panel p-4 p-md-5 mb-4">
      <span class="eyebrow">Кабинет работодателя</span>
      <h1 class="h2 fw-bold mt-2">Здравствуйте, {{ user?.name }}!</h1>
      <p class="text-secondary mb-0">
        Публикуйте вакансии и следите за откликами кандидатов.
      </p>
    </div>
    <div class="row g-4">
      <section class="col-lg-5">
        <div class="panel p-4">
          <h2 class="h4 mb-3">Опубликовать вакансию</h2>
          <form @submit.prevent="submit">
            <div class="mb-3">
              <label class="form-label" for="title">Название вакансии</label
              ><input
                id="title"
                v-model.trim="form.title"
                class="form-control"
                required
              />
            </div>
            <div class="mb-3">
              <label class="form-label" for="company">Компания</label
              ><input
                id="company"
                v-model.trim="form.company"
                class="form-control"
                required
              />
            </div>
            <div class="row">
              <div class="col-6 mb-3">
                <label class="form-label" for="salary">Зарплата, ₽</label
                ><input
                  id="salary"
                  v-model="form.salary"
                  class="form-control"
                  type="number"
                  min="0"
                  required
                />
              </div>
              <div class="col-6 mb-3">
                <label class="form-label" for="location">Город</label
                ><input
                  id="location"
                  v-model.trim="form.location"
                  class="form-control"
                  required
                />
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label" for="industry">Отрасль</label
              ><select
                id="industry"
                v-model="form.industry"
                class="form-select"
              >
                <option value="it">IT и технологии</option>
                <option value="design">Дизайн</option>
                <option value="marketing">Маркетинг</option>
                <option value="finance">Финансы</option>
              </select>
            </div>
            <div class="row">
              <div class="col-6 mb-3">
                <label class="form-label" for="format">Формат</label
                ><select id="format" v-model="form.format" class="form-select">
                  <option>Удалённо</option>
                  <option>Гибрид</option>
                  <option>В офисе</option>
                </select>
              </div>
              <div class="col-6 mb-3">
                <label class="form-label" for="experience">Опыт</label
                ><select
                  id="experience"
                  v-model="form.experience"
                  class="form-select"
                >
                  <option>Без опыта</option>
                  <option>1-3 года</option>
                  <option>3-6 лет</option>
                </select>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label" for="description">Описание</label
              ><textarea
                id="description"
                v-model.trim="form.description"
                class="form-control"
                rows="4"
                required
              />
            </div>
            <p v-if="error" class="alert alert-danger" role="alert">
              {{ error }}
            </p>
            <p v-if="success" class="alert alert-success" role="status">
              {{ success }}
            </p>
            <button class="btn btn-primary w-100" :disabled="saving">
              {{ saving ? "Публикуем…" : "Опубликовать вакансию" }}
            </button>
          </form>
        </div>
      </section>
      <section class="col-lg-7">
        <div class="panel p-4">
          <h2 class="h4 mb-3">Вакансии и отклики</h2>
          <p v-if="loading" role="status">Загружаем вакансии…</p>
          <p v-else-if="!myJobs.length" class="text-secondary">
            Пока нет опубликованных вакансий.
          </p>
          <div v-for="job in myJobs" :key="job.id" class="border-bottom py-3">
            <h3 class="h6 mb-1">
              <RouterLink :to="`/vacancies/${job.id}`">{{
                job.title
              }}</RouterLink>
            </h3>
            <p class="small text-secondary mb-1">
              {{ job.company }} ·
              {{ Number(job.salary).toLocaleString("ru-RU") }} ₽
            </p>
            <span class="badge text-bg-light"
              >Откликов: {{ countFor(job.id) }}</span
            >
          </div>
        </div>
      </section>
    </div>
  </section>
</template>
