<template>
  <aside class="col-lg-4" aria-label="Ингредиенты и пищевая ценность блюда">
    <div class="bg-white p-4 rounded-3 shadow-sm mb-4 sticky-top" style="top: 80px;">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="h5 fw-bold mb-0">Ингредиенты</h2>
        <span class="badge bg-secondary-subtle border">{{ servings }}</span>
      </div>

      <p class="small text-muted mb-3">Отмечайте чекбоксом подготовленные продукты:</p>

      <div class="ingredient-list">
        <label
          v-for="(item, idx) in ingredients"
          :key="idx"
          class="ingredient-item d-flex align-items-center"
        >
          <input type="checkbox" class="form-check-input me-2" />
          <span>{{ item }}</span>
        </label>
      </div>

      <div class="mt-4 pt-3 border-top">
        <h3 class="h6 fw-bold mb-2">Энергетическая ценность (на 100 г):</h3>
        <div class="row text-center g-2">
          <div class="col-3">
            <div class="p-2 bg-light rounded">
              <small class="text-muted d-block">Ккал</small>
              <span class="fw-bold">{{ nutrition.kcal }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 bg-light rounded">
              <small class="text-muted d-block">Белки</small>
              <span class="fw-bold">{{ nutrition.protein }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 bg-light rounded">
              <small class="text-muted d-block">Жиры</small>
              <span class="fw-bold">{{ nutrition.fat }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 bg-light rounded">
              <small class="text-muted d-block">Углев.</small>
              <span class="fw-bold">{{ nutrition.carbs }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
defineProps({
  ingredients: {
    type: Array,
    default: () => []
  },
  servings: {
    type: String,
    default: '4 порции'
  },
  nutrition: {
    type: Object,
    default: () => ({ kcal: 300, protein: '12 г', fat: '14 г', carbs: '30 г' })
  }
})
</script>
