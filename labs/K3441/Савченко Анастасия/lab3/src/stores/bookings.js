import { defineStore } from 'pinia'
import { bookingsApi } from '@/api'
import useAuthStore from '@/stores/auth'

const getList = async (request) => {
  try {
    const response = await request()

    return response.data
  } catch (error) {
    if (error.response?.status === 403) {
      return []
    }

    throw error
  }
}

const useBookingsStore = defineStore('bookings', {
  state: () => ({
    bookings: [],
    upcoming: []
  }),

  actions: {
    async loadBookings() {
      const { user } = useAuthStore()

      this.bookings = await getList(() => bookingsApi.getByUser(user.id))

      return this.bookings
    },

    async loadUpcoming(today) {
      const { user } = useAuthStore()

      this.upcoming = await getList(() => bookingsApi.getUpcoming(user.id, today))

      return this.upcoming
    },

    async createBooking(data) {
      const { user } = useAuthStore()

      return bookingsApi.create({ ...data, userId: user.id, status: 'pending' })
    },

    async cancelBooking(id) {
      const response = await bookingsApi.cancel(id)
      const booking = this.bookings.find((item) => item.id === id)

      booking.status = 'cancelled'

      return response
    }
  }
})

export default useBookingsStore
