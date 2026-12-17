<script setup>
import { reactive, watch } from "vue";
import FormField from "./FormField.vue";
import { industries, experiences } from "../utils";
const props = defineProps({ vacancy: Object, loading: Boolean });
const emit = defineEmits(["save", "cancel"]);
const empty = () => ({
  title: "",
  companyName: "",
  salary: 0,
  industry: "IT",
  experience: "Без опыта",
  description: "",
  requirements: "",
});
const form = reactive(empty());
watch(
  () => props.vacancy,
  (item) => {
    Object.assign(form, empty(), item || {});
    form.requirements = (item?.requirements || []).join("\n");
  },
  { immediate: true },
);
function submit() {
  emit("save", {
    ...form,
    requirements: form.requirements
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  });
}
</script>
<template>
  <form id="editor" @submit.prevent="submit">
    <div class="two-columns">
      <FormField
        v-model="form.title"
        name="title"
        label="Название"
        required
      /><FormField
        v-model="form.companyName"
        name="companyName"
        label="Компания"
        required
      />
    </div>
    <FormField
      v-model="form.salary"
      name="salary"
      label="Зарплата, ₽"
      type="number"
      :min="0"
      required
    />
    <div class="two-columns">
      <label class="field" for="industry"
        >Отрасль<select id="industry" v-model="form.industry">
          <option v-for="v in industries" :key="v">{{ v }}</option>
        </select></label
      ><label class="field" for="experience"
        >Опыт<select id="experience" v-model="form.experience">
          <option v-for="v in experiences" :key="v">{{ v }}</option>
        </select></label
      >
    </div>
    <FormField
      v-model="form.description"
      name="description"
      label="Описание"
      type="textarea"
      required
    />
    <FormField
      v-model="form.requirements"
      name="requirements"
      label="Требования (каждое с новой строки)"
      type="textarea"
      required
    />
    <div class="actions">
      <button :disabled="loading">Сохранить вакансию</button
      ><button
        type="button"
        class="secondary"
        :disabled="loading"
        @click="
          Object.assign(form, empty());
          emit('cancel');
        "
      >
        {{ vacancy ? "Отменить" : "Очистить" }}
      </button>
    </div>
  </form>
</template>
