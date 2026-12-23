<script setup>
defineProps({ filters: { type: Object, required: true } });
defineEmits(["reset"]);

const formats = ["Удалённо", "Гибрид", "В офисе"];
const experiences = ["Без опыта", "1–3 года", "3–6 лет"];
</script>

<template>
  <form class="filter-panel p-4" aria-label="Фильтры вакансий" @submit.prevent>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="h5 mb-0">Фильтры</h2>
      <button
        class="btn btn-link btn-sm p-0 text-decoration-none"
        type="reset"
        @click="$emit('reset')"
      >
        Сбросить
      </button>
    </div>
    <label class="form-label small fw-semibold" for="industry">Отрасль</label>
    <select id="industry" v-model="filters.industry" class="form-select mb-3">
      <option value="all">Все отрасли</option>
      <option value="it">IT и технологии</option>
      <option value="design">Дизайн</option>
      <option value="marketing">Маркетинг</option>
      <option value="finance">Финансы</option>
    </select>
    <fieldset class="mb-3">
      <legend class="form-label small fw-semibold">Формат работы</legend>
      <div v-for="(format, index) in formats" :key="format" class="form-check">
        <input
          :id="`format-${index}`"
          v-model="filters.formats"
          class="form-check-input"
          type="checkbox"
          :value="format"
        />
        <label class="form-check-label" :for="`format-${index}`">
          {{ format }}
        </label>
      </div>
    </fieldset>
    <label class="form-label small fw-semibold" for="experience"
      >Опыт работы</label
    >
    <select
      id="experience"
      v-model="filters.experience"
      class="form-select mb-3"
    >
      <option value="all">Любой опыт</option>
      <option
        v-for="experience in experiences"
        :key="experience"
        :value="experience"
      >
        {{ experience }}
      </option>
    </select>
    <label class="form-label small fw-semibold" for="salary">Зарплата от</label>
    <div class="input-group">
      <input
        id="salary"
        v-model="filters.salary"
        type="number"
        min="0"
        class="form-control"
        placeholder="₽"
      />
      <span class="input-group-text">₽ в месяц</span>
    </div>
  </form>
</template>
