<script setup>
import { formatPrice } from '@/utils/format'

defineProps({
  property: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <article class="property-card">
    <img
      :src="`/${property.images[0]}`"
      :alt="`Фотография объекта: ${property.title}`"
      class="property-image"
    />

    <div class="property-info">
      <h3>{{ property.title }}</h3>

      <p class="property-location">
        {{ property.location }}
      </p>

      <p class="property-price">
        {{ formatPrice(property.price) }} / мес.
      </p>

      <RouterLink
        :to="`/property/${property.id}`"
        class="btn btn-outline-primary"
        :aria-label="`Подробнее: ${property.title}`"
      >
        Подробнее
      </RouterLink>
    </div>
  </article>
</template>
