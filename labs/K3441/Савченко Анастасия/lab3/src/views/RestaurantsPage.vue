<template>
  <base-layout>
    <h1 class="mb-4">Рестораны</h1>

    <div class="row">
      <aside class="col-md-4 col-lg-3 mb-4">
        <restaurant-filters :filters="$route.query" @search="search" />
      </aside>

      <div class="col-md-8 col-lg-9" aria-live="polite">
        <request-status :is-loading="isLoading" :error="error" />

        <p v-if="!isLoading && !error && !restaurants.length">Ничего не найдено</p>

        <div class="row">
          <div class="col-sm-6 col-lg-4 mb-4" v-for="restaurant in restaurants" :key="restaurant.id">
            <restaurant-card :restaurant="restaurant" />
          </div>
        </div>
      </div>
    </div>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import useRestaurantsStore from '@/stores/restaurants'
import useRequest from '@/composables/useRequest'
import BaseLayout from '@/layouts/BaseLayout.vue'
import RequestStatus from '@/components/common/RequestStatus.vue'
import RestaurantFilters from '@/components/restaurants/RestaurantFilters.vue'
import RestaurantCard from '@/components/restaurants/RestaurantCard.vue'

export default {
  name: 'RestaurantsPage',

  components: { BaseLayout, RequestStatus, RestaurantFilters, RestaurantCard },

  setup() {
    const { isLoading, error, run } = useRequest()

    return { isLoading, error, run }
  },

  computed: {
    ...mapState(useRestaurantsStore, ['restaurants'])
  },

  watch: {
    '$route.query': {
      handler(query) {
        this.run(() => this.loadRestaurants(query), 'Не удалось загрузить рестораны')
      },
      immediate: true
    }
  },

  methods: {
    ...mapActions(useRestaurantsStore, ['loadRestaurants']),

    search(filters) {
      const query = {}

      for (const [key, value] of Object.entries(filters)) {
        if (value) {
          query[key] = value
        }
      }

      this.$router.push({ name: 'restaurants', query })
    }
  }
}
</script>
