<script setup>
import { computed, onMounted, ref } from "vue";
import { api } from "../services/api";
import { useTask } from "../composables/useTask";
import { money } from "../utils";
import TaskStatus from "../components/TaskStatus.vue";
import FormField from "../components/FormField.vue";
const query = ref(""),
  resumes = ref([]),
  ready = ref(false);
const { loading, error, run } = useTask();
const filtered = computed(() =>
  resumes.value.filter((r) =>
    `${r.title} ${r.skills}`
      .toLowerCase()
      .includes(query.value.trim().toLowerCase()),
  ),
);
function load() {
  run(async () => {
    resumes.value = (await api.get("/resumes")).data;
    ready.value = true;
  });
}
onMounted(load);
</script>
<template>
  <h1>Поиск сотрудников</h1>
  <FormField
    v-model="query"
    name="candidate-query"
    label="Должность или навык"
    type="search"
  /><TaskStatus :loading="loading" :error="error" /><button
    v-if="error"
    @click="load"
  >
    Повторить запрос
  </button>
  <p v-if="ready" role="status">Найдено: {{ filtered.length }}</p>
  <div class="grid">
    <article v-for="resume in filtered" :key="resume.id" class="card">
      <h2>
        <RouterLink :to="`/candidates/${resume.id}`">{{
          resume.candidateName
        }}</RouterLink>
      </h2>
      <p>{{ resume.title }}</p>
      <p>{{ resume.city }} · {{ money(resume.salary) }}</p>
      <p class="muted">{{ resume.skills }}</p>
    </article>
  </div>
</template>
