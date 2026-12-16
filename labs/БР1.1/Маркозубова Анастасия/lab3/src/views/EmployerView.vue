<script setup>
import { onMounted, ref } from "vue";
import { api } from "../services/api";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
import VacancyForm from "../components/VacancyForm.vue";
import VacancyCard from "../components/VacancyCard.vue";
import TaskStatus from "../components/TaskStatus.vue";
const { user } = useAuth();
const vacancies = ref([]),
  selected = ref(null),
  formKey = ref(0),
  ready = ref(false);
const { loading, error, success, run } = useTask();
async function load() {
  vacancies.value = (
    await api.get("/vacancies", { params: { userId: user.value.id } })
  ).data;
  ready.value = true;
}
onMounted(() => run(load));
function save(payload) {
  run(async () => {
    await api.request({
      url: `/vacancies${selected.value ? "/" + selected.value.id : ""}`,
      method: selected.value ? "put" : "post",
      data: payload,
    });
    selected.value = null;
    formKey.value++;
    await load();
  }, "Вакансия сохранена.");
}
function edit(vacancy) {
  selected.value = vacancy;
  document.getElementById("editor-heading").scrollIntoView();
}
function remove(vacancy) {
  if (!confirm(`Удалить вакансию «${vacancy.title}»?`)) return;
  run(async () => {
    await api.delete(`/vacancies/${vacancy.id}`);
    if (selected.value?.id === vacancy.id) {
      selected.value = null;
      formKey.value++;
    }
    await load();
  }, "Вакансия удалена.");
}
</script>
<template>
  <h1>Кабинет работодателя</h1>
  <p>{{ user.firstname }} {{ user.lastname }}</p>
  <TaskStatus :loading="loading" :error="error" :success="success" />
  <button v-if="error && !ready" @click="run(load)">Повторить запрос</button>
  <section v-if="ready" class="card">
    <h2 id="editor-heading">
      {{ selected ? "Редактировать вакансию" : "Добавить вакансию" }}
    </h2>
    <VacancyForm
      :key="formKey"
      :vacancy="selected"
      :loading="loading"
      @save="save"
      @cancel="selected = null"
    />
  </section>
  <h2>Мои вакансии</h2>
  <p v-if="ready && !vacancies.length">Вакансий пока нет.</p>
  <div class="grid">
    <VacancyCard
      v-for="vacancy in vacancies"
      :key="vacancy.id"
      :vacancy="vacancy"
      ><div class="actions">
        <button class="secondary" :disabled="loading" @click="edit(vacancy)">
          Изменить</button
        ><button class="danger" :disabled="loading" @click="remove(vacancy)">
          Удалить
        </button>
      </div></VacancyCard
    >
  </div>
</template>
