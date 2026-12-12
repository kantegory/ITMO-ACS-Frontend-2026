<script setup>
import { useTemplateRef } from 'vue';
import AppIcon from './AppIcon.vue';

defineProps({
  cuisines: { type: Map, required: true },
  districts: { type: Map, required: true },
});

const query = defineModel('query', { type: String, required: true });
const cuisine = defineModel('cuisine', { type: String, required: true });
const district = defineModel('district', { type: String, required: true });
const price = defineModel('price', { type: String, required: true });
const search = useTemplateRef('search');

defineExpose({ focusSearch: () => search.value.focus() });
</script>

<template>
  <form class="filter-panel" role="search" aria-label="Поиск ресторанов" @submit.prevent>
    <div class="filter-fields">
      <div class="filter-field">
        <label class="form-label" for="query">Поиск</label>
        <div class="field-with-icon">
          <AppIcon name="search" />
          <input id="query" ref="search" v-model="query" class="form-control" type="search" placeholder="Название ресторана">
        </div>
      </div>
      <div class="filter-field">
        <label class="form-label" for="cuisine">Кухня</label>
        <div class="field-with-icon">
          <AppIcon name="cutlery" />
          <select id="cuisine" v-model="cuisine" class="form-select">
            <option value="">Все кухни</option>
            <option v-for="[value, label] in cuisines" :key="value" :value="value">{{ label }}</option>
          </select>
        </div>
      </div>
      <div class="filter-field">
        <label class="form-label" for="district">Район</label>
        <div class="field-with-icon">
          <AppIcon name="pin" />
          <select id="district" v-model="district" class="form-select">
            <option value="">Все районы</option>
            <option v-for="[value, label] in districts" :key="value" :value="value">{{ label }}</option>
          </select>
        </div>
      </div>
      <div class="filter-field">
        <label class="form-label" for="price">Средний чек</label>
        <div class="field-with-icon">
          <AppIcon name="card" />
          <select id="price" v-model="price" class="form-select">
            <option value="">Любой бюджет</option>
            <option value="low">До 2 000 ₽</option>
            <option value="middle">2 000–3 000 ₽</option>
            <option value="high">Свыше 3 000 ₽</option>
          </select>
        </div>
      </div>
    </div>
  </form>
</template>
