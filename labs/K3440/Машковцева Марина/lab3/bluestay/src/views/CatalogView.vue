<script setup>
import { ref, computed } from 'vue'
import PropertyCard from '@/components/PropertyCard.vue'
import PropertyFilters from '@/components/PropertyFilters.vue'
import { useProperties } from '@/composables/useProperties'

const { properties, loading, error } = useProperties()

const filters = ref({
  city: '',
  rooms: '',
  minPrice: '',
  maxPrice: ''
})

const cities = computed(() => {
  return [...new Set(
    properties.value.map(property => property.location.split(',')[0])
  )].sort()
})

const filteredProperties = computed(() => {
  return properties.value.filter(property => {
    const city = property.location.split(',')[0]

    const matchesCity =
      !filters.value.city || city === filters.value.city

    const matchesRooms =
      !filters.value.rooms ||
      String(property.rooms).toLowerCase() ===
      filters.value.rooms.toLowerCase()

    const matchesMinPrice =
      filters.value.minPrice === '' ||
      property.price >= Number(filters.value.minPrice)

    const matchesMaxPrice =
      filters.value.maxPrice === '' ||
      property.price <= Number(filters.value.maxPrice)

    return (
      matchesCity &&
      matchesRooms &&
      matchesMinPrice &&
      matchesMaxPrice
    )
  })
})
</script>

<template>
  <section class="container py-5">
    <h1 class="mb-4">Найти жильё</h1>

    <PropertyFilters
      v-model="filters"
      :cities="cities"
    />

    <p v-if="loading" role="status">
      Загрузка объявлений...
    </p>

    <p v-else-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </p>

    <template v-else>
      <p class="mb-4" aria-live="polite">
        Найдено объявлений: {{ filteredProperties.length }}
      </p>

      <p v-if="!filteredProperties.length">
        По выбранным параметрам ничего не найдено.
      </p>

      <div v-else class="row g-4">
        <div
          v-for="property in filteredProperties"
          :key="property.id"
          class="col-md-6 col-lg-4"
        >
          <PropertyCard :property="property" />
        </div>
      </div>
    </template>
  </section>
</template>
