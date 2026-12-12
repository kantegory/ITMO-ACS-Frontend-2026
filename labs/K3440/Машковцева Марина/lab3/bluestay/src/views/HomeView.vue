<script setup>
import { computed } from 'vue'
import PropertyCard from '@/components/PropertyCard.vue'
import { useProperties } from '@/composables/useProperties'

const { properties, loading, error } = useProperties()

const popularProperties = computed(() => properties.value.slice(0, 3))
</script>

<template>
  <section class="hero">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-lg-7">
          <h1>Найдите место, которое станет вашим домом</h1>

          <p>
            Квартиры и дома для комфортной аренды.
            Выбирайте подходящий вариант и связывайтесь с владельцем.
          </p>

          <RouterLink to="/catalog" class="btn btn-primary btn-lg">
            Смотреть объявления
          </RouterLink>
        </div>
      </div>
    </div>
  </section>

  <section class="properties-section py-5">
    <div class="container">
      <h2 class="section-title mb-4">
        Популярные предложения
      </h2>

      <p v-if="loading" role="status">
        Загрузка объявлений...
      </p>

      <p v-else-if="error" class="alert alert-danger" role="alert">
        {{ error }}
      </p>

      <div v-else class="row g-4">
        <div
          v-for="property in popularProperties"
          :key="property.id"
          class="col-md-6 col-lg-4"
        >
          <PropertyCard :property="property" />
        </div>
      </div>
    </div>
  </section>
</template>
