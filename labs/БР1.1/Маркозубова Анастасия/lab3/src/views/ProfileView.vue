<script setup>
import { onMounted, reactive, ref } from "vue";
import { api } from "../services/api";
import { useAuth } from "../composables/useAuth";
import { useTask } from "../composables/useTask";
import FormField from "../components/FormField.vue";
import TaskStatus from "../components/TaskStatus.vue";
const { user } = useAuth();
const form = reactive({
    title: "",
    city: "",
    salary: 0,
    skills: "",
    education: "",
    experience: "",
  }),
  id = ref(null),
  ready = ref(false);
const { loading, error, success, run } = useTask();
function load() {
  run(async () => {
    const { data } = await api.get("/resumes");
    if (data[0]) {
      Object.assign(form, data[0]);
      id.value = data[0].id;
    }
    ready.value = true;
  });
}
onMounted(load);
function save() {
  run(async () => {
    const payload = {
      ...form,
      candidateName: `${user.value.firstname} ${user.value.lastname}`,
    };
    const { data } = await api.request({
      url: `/resumes${id.value ? "/" + id.value : ""}`,
      method: id.value ? "put" : "post",
      data: payload,
    });
    id.value = data.id;
  }, "Резюме сохранено.");
}
</script>
<template>
  <h1>Личный кабинет</h1>
  <p>{{ user.firstname }} {{ user.lastname }} · {{ user.email }}</p>
  <TaskStatus :loading="loading" :error="error" :success="success" />
  <button v-if="!ready && error" @click="load">Повторить запрос</button>
  <section v-if="ready" class="card">
    <h2>Моё резюме</h2>
    <form id="resume" @submit.prevent="save">
      <div class="two-columns">
        <FormField
          v-model="form.title"
          name="title"
          label="Желаемая должность"
          required
        /><FormField v-model="form.city" name="city" label="Город" required />
      </div>
      <FormField
        v-model="form.salary"
        name="salary"
        label="Желаемая зарплата, ₽"
        type="number"
        :min="0"
        required
      />
      <FormField
        v-for="field in [
          ['skills', 'Навыки'],
          ['education', 'Образование'],
          ['experience', 'Опыт работы'],
        ]"
        :key="field[0]"
        v-model="form[field[0]]"
        :name="field[0]"
        :label="field[1]"
        type="textarea"
        required
      />
      <button :disabled="loading">Сохранить резюме</button>
    </form>
  </section>
  <p><RouterLink to="/applications">Мои отклики →</RouterLink></p>
</template>
