<script setup>
defineProps({ carpet: { type: Object, required: true } })
const shapes = SHAPE_NAMES
const priceLabel = window.formatPrice
</script>

<template>
  <article class="card h-100">
    <div class="carpet-img" role="img" :style="{ backgroundColor: carpet.hex }"
         :aria-label="'Ковёр «' + carpet.title + '», цвет: ' + carpet.color"></div>
    <div class="card-body">
      <h3 class="card-title h5">
        <a :href="'carpet.html?id=' + carpet.id" class="text-decoration-none">{{ carpet.title }}</a>
      </h3>
      <p class="mb-1 text-muted">{{ carpet.category?.title }}</p>
      <p class="mb-1">{{ shapes[carpet.shape] }}, {{ carpet.material }}, {{ carpet.color }}</p>
      <p class="mb-1">Рейтинг: {{ carpet.rating_avg }} из 5 (отзывов: {{ carpet.reviews_count }})</p>
      <p><strong>{{ priceLabel(carpet.price) }}</strong></p>
    </div>
  </article>
</template>
