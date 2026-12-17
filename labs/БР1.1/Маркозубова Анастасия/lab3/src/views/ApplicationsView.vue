<script setup>
import { onMounted, ref } from "vue";
import { api } from "../services/api";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
import TaskStatus from "../components/TaskStatus.vue";
const { user } = useAuth(),
  applications = ref([]),
  ready = ref(false);
const { loading, error, run } = useTask();
function load() {
  run(async () => {
    const [items, jobs] = await Promise.all([
      api.get("/applications"),
      api.get("/vacancies"),
    ]);
    applications.value = items.data.map((item) => ({
      ...item,
      vacancy: jobs.data.find((v) => String(v.id) === String(item.vacancyId)),
    }));
    ready.value = true;
  });
}
onMounted(load);
</script>
<template>
  <h1>{{ user.role === "employer" ? "Входящие отклики" : "Мои отклики" }}</h1>
  <TaskStatus :loading="loading" :error="error" /><button
    v-if="error"
    @click="load"
  >
    Повторить запрос
  </button>
  <p v-if="ready && !applications.length">Откликов пока нет.</p>
  <div class="stack">
    <article v-for="item in applications" :key="item.id" class="card">
      <h2>
        <RouterLink v-if="item.vacancy" :to="`/vacancies/${item.vacancyId}`">{{
          item.vacancy.title
        }}</RouterLink
        ><span v-else>Вакансия больше не доступна</span>
      </h2>
      <p v-if="user.role === 'employer'">{{ item.candidateName }}</p>
      <p v-else>{{ item.vacancy?.companyName }}</p>
      <p>Статус: {{ item.status }}</p>
      <time :datetime="item.createdAt">{{
        new Date(item.createdAt).toLocaleDateString("ru-RU")
      }}</time>
    </article>
  </div>
</template>
