<script setup>
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { api } from "../services/api";
import { useTask } from "../composables/useTask";
import { money } from "../utils";
import TaskStatus from "../components/TaskStatus.vue";
const resume = ref(null),
  route = useRoute();
const { loading, error, run } = useTask();
onMounted(() =>
  run(async () => {
    resume.value = (
      await api.get(`/resumes/${encodeURIComponent(route.params.id)}`)
    ).data;
  }),
);
</script>
<template>
  <RouterLink to="/candidates">← Все сотрудники</RouterLink
  ><TaskStatus :loading="loading" :error="error" />
  <article v-if="resume" class="card details">
    <h1>{{ resume.candidateName }}</h1>
    <h2>{{ resume.title }}</h2>
    <p>{{ resume.city }} · {{ money(resume.salary) }}</p>
    <template
      v-for="field in [
        ['skills', 'Навыки'],
        ['education', 'Образование'],
        ['experience', 'Опыт работы'],
      ]"
      :key="field[0]"
      ><h2>{{ field[1] }}</h2>
      <p class="preserve">{{ resume[field[0]] }}</p></template
    >
  </article>
</template>
