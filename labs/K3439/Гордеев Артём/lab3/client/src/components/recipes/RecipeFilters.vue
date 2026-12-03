<template>
  <div class="row align-items-center mb-4 g-3">
    <div class="col-lg-6">
      <div class="d-flex gap-2 flex-wrap" role="group" aria-label="Быстрый выбор категории блюда">
        <button
          v-for="item in categories"
          :key="item.value"
          type="button"
          :class="[
            'btn btn-sm btn-outline-secondary btn-category-tag',
            { active: category === item.value }
          ]"
          @click="$emit('update:category', item.value)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="col-lg-6">
      <div class="row g-2 justify-content-lg-end">
        <div class="col-auto">
          <label for="category-filter" class="visually-hidden">Фильтр по категории</label>
          <select
            id="category-filter"
            class="form-select form-select-sm"
            aria-label="Фильтр по категории блюда"
            :value="category"
            @change="$emit('update:category', $event.target.value)"
          >
            <option value="all">Категория: Все</option>
            <option value="breakfast">Завтраки</option>
            <option value="lunch">Обеды</option>
            <option value="dinner">Ужины</option>
            <option value="dessert">Десерты</option>
          </select>
        </div>

        <div class="col-auto">
          <label for="difficulty-filter" class="visually-hidden">Фильтр по сложности</label>
          <select
            id="difficulty-filter"
            class="form-select form-select-sm"
            aria-label="Фильтр по сложности приготовления"
            :value="difficulty"
            @change="$emit('update:difficulty', $event.target.value)"
          >
            <option value="all">Сложность: Любая</option>
            <option value="easy">Просто</option>
            <option value="medium">Средне</option>
            <option value="hard">Сложно</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  category: {
    type: String,
    default: 'all'
  },
  difficulty: {
    type: String,
    default: 'all'
  }
})

defineEmits(['update:category', 'update:difficulty'])

const categories = [
  { value: 'all', label: 'Все блюда' },
  { value: 'breakfast', label: 'Завтраки' },
  { value: 'lunch', label: 'Обеды' },
  { value: 'dinner', label: 'Ужины' },
  { value: 'dessert', label: 'Десерты' }
]
</script>
