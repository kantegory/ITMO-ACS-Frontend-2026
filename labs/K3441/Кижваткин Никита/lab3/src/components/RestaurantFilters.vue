<script setup>
import { CITIES, CUISINES } from '@/composables/useFormat';

// Объект фильтров приходит из composable и меняется на месте, родитель следит за ним через watch.
const props = defineProps({ filters: { type: Object, required: true } });
const emit = defineEmits(['reset']);

const prices = [
  { value: '', label: 'Любой', aria: 'Любой' },
  { value: '1', label: '₽', aria: 'Недорого' },
  { value: '2', label: '₽₽', aria: 'Средне' },
  { value: '3', label: '₽₽₽', aria: 'Дорого' },
  { value: '4', label: '₽₽₽₽', aria: 'Очень дорого' },
];
</script>

<template>
  <form class="card card-body filters" @submit.prevent>
    <h2 class="h5 mb-3">Фильтры</h2>

    <fieldset class="mb-3">
      <legend class="form-label fs-6 fw-semibold">Кухня</legend>
      <div v-for="(label, code) in CUISINES" :key="code" class="form-check">
        <input :id="`c-${code}`" v-model="props.filters.cuisines" class="form-check-input" type="checkbox" :value="code">
        <label class="form-check-label" :for="`c-${code}`">{{ label }}</label>
      </div>
    </fieldset>

    <div class="mb-3">
      <label class="form-label fw-semibold" for="city">Город</label>
      <select id="city" v-model="props.filters.city" class="form-select">
        <option value="">Все города</option>
        <option v-for="city in CITIES" :key="city">{{ city }}</option>
      </select>
    </div>

    <fieldset class="mb-3">
      <legend class="form-label fs-6 fw-semibold">Средний чек</legend>
      <div class="btn-group btn-group-sm w-100" role="group">
        <template v-for="p in prices" :key="p.value">
          <input :id="`p-${p.value || 0}`" v-model="props.filters.price" type="radio" class="btn-check" name="price" :value="p.value">
          <label class="btn btn-outline-secondary" :for="`p-${p.value || 0}`" :aria-label="p.aria">{{ p.label }}</label>
        </template>
      </div>
    </fieldset>

    <button class="btn btn-link text-secondary" type="button" @click="emit('reset')">Сбросить фильтры</button>
  </form>
</template>
