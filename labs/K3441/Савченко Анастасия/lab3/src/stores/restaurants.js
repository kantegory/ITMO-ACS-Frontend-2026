import { defineStore } from 'pinia'
import { restaurantsApi, reviewsApi } from '@/api'

const useRestaurantsStore = defineStore('restaurants', {
  state: () => ({
    restaurants: [],
    restaurant: null
  }),

  actions: {
    async loadRestaurants(filters) {
      const response = await restaurantsApi.getAll(filters)

      this.restaurants = response.data

      return response
    },

    async loadRestaurant(id) {
      this.restaurant = null

      const response = await restaurantsApi.getById(id)

      this.restaurant = response.data

      return response
    },

    async createReview(data) {
      const response = await reviewsApi.create(data)

      this.restaurant.reviews.push(response.data)

      return response
    }
  }
})

export default useRestaurantsStore
