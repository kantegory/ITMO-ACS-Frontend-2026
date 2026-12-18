<script setup>
import { computed, ref } from 'vue'
import { normalize } from '../lib/recipes.js'
const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  options: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue'])
const search = ref('')
const found = computed(() =>
  props.options.filter((item) =>
    normalize([item.name, ...(item.aliases || [])].join(' ')).includes(
      normalize(search.value),
    ),
  ),
)
const selected = computed(() =>
  props.options.filter((item) => props.modelValue.includes(item.id)),
)
function toggle(id) {
  emit(
    'update:modelValue',
    props.modelValue.includes(id)
      ? props.modelValue.filter((value) => value !== id)
      : [...props.modelValue, id],
  )
}
</script>
<template>
  <div class="ingredient-picker">
    <details>
      <summary>Ингредиенты · выбрано {{ modelValue.length }}</summary>
      <label class="field-label"
        >Найти ингредиент<input
          v-model="search"
          type="search"
          class="form-control"
          placeholder="Например, нут"
      /></label>
      <div class="ingredient-options">
        <label v-for="item in found" :key="item.id" class="ingredient-option"
          ><input
            type="checkbox"
            :value="item.id"
            :checked="modelValue.includes(item.id)"
            @change="toggle(item.id)"
          />
          {{ item.name }}</label
        >
        <p v-if="!found.length">Ничего не найдено.</p>
      </div>
    </details>
    <div v-if="selected.length" class="ingredient-chips">
      <button
        v-for="item in selected"
        :key="item.id"
        type="button"
        class="ingredient-chip"
        :aria-label="`Убрать ${item.name}`"
        @click="toggle(item.id)"
      >
        {{ item.name }} ×
      </button>
    </div>
  </div>
</template>
