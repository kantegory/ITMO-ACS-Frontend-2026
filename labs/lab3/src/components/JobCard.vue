<script setup>
import { useSavedJobs } from "../composables/useSavedJobs";
defineProps({ job: { type: Object, required: true } });
const { isSaved, toggleSaved } = useSavedJobs();
const money = (amount) => `${Number(amount).toLocaleString("ru-RU")} ₽`;
</script>

<template>
  <article class="card-job p-4">
    <div class="d-flex justify-content-between">
      <div class="logo-box mb-3" aria-hidden="true">
        {{ job.company?.charAt(0) || "C" }}
      </div>
      <button
        class="btn btn-sm"
        :class="isSaved(job.id) ? 'btn-warning' : 'btn-outline-secondary'"
        type="button"
        :aria-label="
          isSaved(job.id) ? 'Убрать из избранного' : 'Сохранить вакансию'
        "
        @click="toggleSaved(job.id)"
      >
        <i
          class="bi"
          :class="isSaved(job.id) ? 'bi-bookmark-fill' : 'bi-bookmark'"
        />
      </button>
    </div>
    <h3 class="h5">
      <RouterLink class="text-decoration-none" :to="`/vacancies/${job.id}`">{{
        job.title
      }}</RouterLink>
    </h3>
    <p class="mb-2">{{ job.company }}</p>
    <p class="fw-bold">{{ money(job.salary) }}</p>
    <p class="small muted mb-0">
      {{ job.location }} · {{ job.format }} · {{ job.experience }}
    </p>
    <p class="small mt-3 mb-0">{{ job.description }}</p>
  </article>
</template>
