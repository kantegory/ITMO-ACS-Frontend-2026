<script setup>
defineProps({ carpet: { type: Object, required: true } })
import { shapes, priceLabel } from '../format'
import CarpetImage from './CarpetImage.vue'
</script>

<template>
  <article class="card h-100">
    <CarpetImage :carpet="carpet" />
    <div class="card-body">
      <h3 class="card-title h5">
        <RouterLink :to="'/carpets/' + carpet.id" class="text-decoration-none">{{ carpet.title }}</RouterLink>
      </h3>
      <p class="mb-1 text-muted">{{ carpet.category?.title }}</p>
      <p class="mb-1">{{ shapes[carpet.shape] }}, {{ carpet.material }}, {{ carpet.color }}</p>
      <p class="mb-1">Рейтинг: {{ carpet.rating_avg }} из 5 (отзывов: {{ carpet.reviews_count }})</p>
      <p><strong>{{ priceLabel(carpet.price) }}</strong></p>
    </div>
  </article>
</template>
