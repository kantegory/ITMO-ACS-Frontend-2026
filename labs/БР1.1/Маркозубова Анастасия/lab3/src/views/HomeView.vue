<script setup>
import { onMounted, ref } from "vue";
import { api } from "../services/api";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
import VacancyCard from "../components/VacancyCard.vue";
import TaskStatus from "../components/TaskStatus.vue";
import AppIcon from "../components/AppIcon.vue";
const { user } = useAuth();
const vacancies = ref([]);
const { loading, error, run } = useTask();
function load() {
  run(async () => {
    const [jobs, companies] = await Promise.all([
      api.get("/vacancies", { params: { _limit: 6 } }),
      api.get("/companies"),
    ]);
    vacancies.value = jobs.data.map((v) => ({
      ...v,
      companyName:
        v.companyName ||
        companies.data.find((c) => String(c.id) === String(v.companyId))?.name,
    }));
  });
}
onMounted(load);
</script>
<template>
  <section
    class="hero-section col-12 col-lg-9 mb-5 mx-auto bg-primary text-white text-center p-5 rounded-5"
  >
    <h1>Найдите работу<br />или сотрудника</h1>
    <p class="lead">
      FinderJobs помогает соискателям и работодателям найти друг друга.
    </p>
    <div
      class="hero-actions d-flex flex-row flex-nowrap justify-content-center gap-2"
    >
      <RouterLink to="/vacancies" class="btn btn-light btn-lg rounded-4"
        >Найти работу</RouterLink
      >
      <RouterLink
        :to="
          user?.role === 'employer'
            ? '/employer'
            : user
              ? '/profile'
              : '/register'
        "
        class="btn btn-outline-light btn-lg rounded-4"
        >Разместить вакансию</RouterLink
      >
    </div>
  </section>
  <section class="mb-5 mx-2">
    <h2 class="text-center mb-4">
      <AppIcon name="briefcase" /> Примеры вакансий
    </h2>
    <TaskStatus :loading="loading" :error="error" />
    <button v-if="error" class="secondary" @click="load">
      Повторить запрос
    </button>
    <div class="grid home-vacancies">
      <VacancyCard
        v-for="vacancy in vacancies"
        :key="vacancy.id"
        :vacancy="vacancy"
        compact
      />
    </div>
  </section>
  <section class="mb-2">
    <h2 class="text-center mb-4 mx-2">Почему FinderJobs?</h2>
    <div class="grid features">
      <article
        class="card h-100 p-4 text-center shadow-sm feature-card rounded-5"
      >
        <h3>Быстрый поиск</h3>
        <p>Находите подходящие вакансии по удобным фильтрам.</p>
      </article>
      <article
        class="card h-100 p-4 text-center shadow-sm feature-card rounded-5"
      >
        <h3>Проверенные компании</h3>
        <p>Изучайте предложения от надёжных работодателей.</p>
      </article>
      <article
        class="card h-100 p-4 text-center shadow-sm feature-card rounded-5"
      >
        <h3>Удобный кабинет</h3>
        <p>Храните резюме и отслеживайте свои отклики.</p>
      </article>
    </div>
  </section>
</template>
