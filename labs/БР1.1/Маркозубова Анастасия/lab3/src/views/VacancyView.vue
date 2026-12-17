<script setup>
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { api } from "../services/api";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
import { money } from "../utils";
import TaskStatus from "../components/TaskStatus.vue";
const route = useRoute(),
  vacancy = ref(null),
  applied = ref(false);
const { user } = useAuth();
const { loading, error, success, run } = useTask();
onMounted(() =>
  run(async () => {
    const [{ data }, companies] = await Promise.all([
      api.get(`/vacancies/${encodeURIComponent(route.params.id)}`),
      api.get("/companies"),
    ]);
    vacancy.value = {
      ...data,
      companyName:
        data.companyName ||
        companies.data.find((c) => String(c.id) === String(data.companyId))
          ?.name,
    };
    if (user.value?.role === "candidate")
      applied.value = (await api.get("/applications")).data.some(
        (a) => String(a.vacancyId) === String(data.id),
      );
  }),
);
function apply() {
  run(async () => {
    await api.post("/applications", { vacancyId: vacancy.value.id });
    applied.value = true;
  }, "Отклик отправлен.");
}
</script>
<template>
  <RouterLink to="/vacancies">← Все вакансии</RouterLink
  ><TaskStatus :loading="loading" :error="error" :success="success" />
  <article v-if="vacancy" class="card details">
    <span class="tag">{{ vacancy.industry }}</span>
    <h1>{{ vacancy.title }}</h1>
    <p>{{ vacancy.companyName }}</p>
    <p class="salary">{{ money(vacancy.salary) }}</p>
    <p>{{ vacancy.experience }}</p>
    <h2>Описание</h2>
    <p class="preserve">{{ vacancy.description }}</p>
    <h2>Требования</h2>
    <ul>
      <li v-for="(item, i) in vacancy.requirements" :key="i">{{ item }}</li>
    </ul>
    <button
      v-if="user?.role === 'candidate'"
      id="apply"
      :disabled="loading || applied"
      @click="apply"
    >
      {{ applied ? "Вы уже откликнулись" : "Откликнуться" }}
    </button>
    <RouterLink
      v-else-if="!user"
      class="button"
      :to="{ path: '/login', query: { next: route.fullPath } }"
      >Войти и откликнуться</RouterLink
    >
    <RouterLink v-if="user?.role === 'candidate'" to="/profile"
      >Моё резюме</RouterLink
    >
  </article>
</template>
