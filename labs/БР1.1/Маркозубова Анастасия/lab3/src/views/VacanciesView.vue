<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "../services/api";
import { useTask } from "../composables/useTask";
import { industries, experiences } from "../utils";
import VacancyCard from "../components/VacancyCard.vue";
import FormField from "../components/FormField.vue";
import TaskStatus from "../components/TaskStatus.vue";
const route = useRoute(),
  router = useRouter();
const filters = reactive({
  q: String(route.query.q || ""),
  industry: String(route.query.industry || ""),
  salary_gte: Math.max(0, Number(route.query.salary_gte) || 0),
  experience: String(route.query.experience || ""),
});
const vacancies = ref([]),
  loaded = ref(false);
const { loading, error, run } = useTask();
function load() {
  run(async () => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(
        ([, value]) => value !== "" && value !== 0,
      ),
    );
    const [jobs, companies] = await Promise.all([
      api.get("/vacancies", { params }),
      api.get("/companies"),
    ]);
    vacancies.value = jobs.data.map((v) => ({
      ...v,
      companyName:
        v.companyName ||
        companies.data.find((c) => String(c.id) === String(v.companyId))?.name,
    }));
    loaded.value = true;
  });
}
function search() {
  router.push({
    path: "/vacancies",
    query: Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "" && v !== 0),
    ),
  });
}
onMounted(load);
</script>
<template>
  <div class="page-heading">
    <p class="eyebrow">НОВЫЕ ВОЗМОЖНОСТИ</p>
    <h1>Поиск вакансий</h1>
  </div>
  <form class="card filters" @submit.prevent="search">
    <FormField
      v-model="filters.q"
      name="query"
      label="Название вакансии"
      type="search"
    />
    <label class="field" for="industry"
      >Отрасль<select id="industry" v-model="filters.industry">
        <option value="">Все отрасли</option>
        <option v-for="item in industries" :key="item">{{ item }}</option>
      </select></label
    >
    <FormField
      v-model="filters.salary_gte"
      name="salary"
      label="Зарплата от, ₽"
      type="number"
      :min="0"
    />
    <label class="field" for="experience"
      >Опыт<select id="experience" v-model="filters.experience">
        <option value="">Любой опыт</option>
        <option v-for="item in experiences" :key="item">{{ item }}</option>
      </select></label
    >
    <button type="submit" :disabled="loading">Найти</button>
  </form>
  <TaskStatus :loading="loading" :error="error" />
  <button v-if="error" class="secondary" @click="load">Повторить запрос</button>
  <p v-if="loaded" role="status">
    {{
      vacancies.length
        ? `Найдено: ${vacancies.length}`
        : "Ничего не найдено. Измените условия поиска."
    }}
  </p>
  <div class="grid">
    <VacancyCard
      v-for="vacancy in vacancies"
      :key="vacancy.id"
      :vacancy="vacancy"
    />
  </div>
</template>
