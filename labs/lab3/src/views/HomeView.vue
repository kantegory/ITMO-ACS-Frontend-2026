<script setup>
import { onMounted } from "vue";
import { useJobs } from "../composables/useJobs";
import JobCard from "../components/JobCard.vue";
import JobFilters from "../components/JobFilters.vue";
const { jobs, loading, error, filters, filteredJobs, loadJobs, resetFilters } =
  useJobs();
onMounted(loadJobs);
</script>
<template>
  <section class="hero-section">
    <div class="container py-5">
      <div class="row align-items-center g-5">
        <div class="col-lg-7">
          <span class="eyebrow"
            >Найди работу, которая подходит именно тебе</span
          >
          <h1 class="display-4 fw-bold mt-3 mb-3">
            Работа мечты,<br /><span class="text-primary"
              >ближе, чем кажется</span
            >
          </h1>
          <p class="lead text-secondary mb-4">
            Вакансии от проверенных компаний, удобный поиск и предложения для
            твоего опыта.
          </p>
          <div class="hero-search shadow-sm">
            <label class="visually-hidden" for="query"
              >Поиск по названию, компании или городу</label
            >
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search" /></span
              ><input
                id="query"
                v-model="filters.query"
                class="form-control"
                type="search"
                placeholder="Должность, компания или город"
              />
            </div>
          </div>
          <div class="d-flex flex-wrap gap-4 mt-4 text-secondary small">
            <span
              ><i class="bi bi-check-circle-fill text-primary me-1" />
              Актуальные вакансии</span
            ><span
              ><i class="bi bi-check-circle-fill text-primary me-1" /> Удобный
              отклик онлайн</span
            >
          </div>
        </div>
        <div class="col-lg-5 d-none d-lg-block">
          <div class="hero-illustration">
            <div class="floating-card card-one">
              <i class="bi bi-briefcase-fill" />
              <div>
                <b>Frontend-разработчик</b><small>от 180 000 ₽ в месяц</small>
              </div>
            </div>
            <div class="floating-card card-two">
              <i class="bi bi-graph-up-arrow" />
              <div>
                <b>Растущие команды</b><small>Найди работу по душе</small>
              </div>
            </div>
            <div class="illustration-circle">
              <i class="bi bi-person-workspace" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section class="container py-5">
    <div
      class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4"
    >
      <div>
        <span class="eyebrow">Для тебя</span>
        <h2 class="h2 fw-bold mt-2 mb-0">Подходящие вакансии</h2>
      </div>
      <span class="text-secondary">{{ filteredJobs.length }} вакансий</span>
    </div>
    <div class="row g-4">
      <aside class="col-lg-3">
        <JobFilters :filters="filters" @reset="resetFilters" />
      </aside>
      <section class="col-lg-9" aria-label="Список вакансий">
        <div
          class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3"
        >
          <h2 class="h4 fw-bold mb-0">Все вакансии</h2>
          <label class="visually-hidden" for="sort">Сортировка вакансий</label
          ><select
            id="sort"
            v-model="filters.sort"
            class="form-select form-select-sm sort-select"
          >
            <option value="recommended">Сначала рекомендуемые</option>
            <option value="salary">Сначала с высокой зарплатой</option>
            <option value="title">По названию</option>
          </select>
        </div>
        <p v-if="loading" class="status" role="status">Загружаем вакансии…</p>
        <p v-else-if="error" class="alert alert-warning" role="alert">
          Не удалось загрузить вакансии. Убедитесь, что API запущен на
          http://localhost:3000. ({{ error }})
        </p>
        <div v-else-if="filteredJobs.length" class="row g-3">
          <div v-for="job in filteredJobs" :key="job.id" class="col-md-6">
            <JobCard :job="job" />
          </div>
        </div>
        <div v-else class="empty-state text-center py-5">
          <i class="bi bi-search display-5 text-primary" />
          <h3 class="h5 mt-3">Ничего не найдено</h3>
          <p class="text-secondary">
            Измените фильтры или попробуйте другой запрос.
          </p>
          <button class="btn btn-outline-primary" @click="resetFilters">
            Сбросить фильтры
          </button>
        </div>
      </section>
    </div>
  </section>
  <section class="stats-section">
    <div class="container py-5">
      <div class="row text-center g-4">
        <div class="col-md-4">
          <strong>{{ jobs.length }}</strong><span>вакансий в каталоге</span>
        </div>
        <div class="col-md-4">
          <strong>4</strong><span>направления карьеры</span>
        </div>
        <div class="col-md-4">
          <strong>100%</strong><span>возможность откликнуться онлайн</span>
        </div>
      </div>
    </div>
  </section>
</template>
