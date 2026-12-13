import { computed } from 'vue'

import { bookingsApi } from '@/api'
import { useAuth } from '@/composables/useAuth'
import { useRequest } from '@/composables/useRequest'
import { bookingGroup } from '@/utils/booking'

// Брони текущего пользователя — нужны и в личном кабинете (ближайшая бронь, число визитов),
// и в истории бронирований (список с фильтром, отмена)
export function useBookings() {
  const { user } = useAuth()

  // Сервер отдаёт брони уже отсортированными: сначала поздние
  const { data: bookings, loading, error, run: load } = useRequest(
    () => bookingsApi.getByUser(user.value.id),
    { initialData: [] },
  )

  const counts = computed(() => {
    const result = { all: bookings.value.length, upcoming: 0, completed: 0, cancelled: 0 }
    bookings.value.forEach((booking) => {
      result[bookingGroup(booking)] += 1
    })
    return result
  })

  // Ближайшая из предстоящих — последняя из них в списке, отсортированном от поздних к ранним
  const nextBooking = computed(() => bookings.value
    .findLast((booking) => bookingGroup(booking) === 'upcoming') ?? null)

  async function cancel(booking) {
    const updated = await bookingsApi.cancel(booking.id)
    Object.assign(booking, updated)
  }

  return { bookings, loading, error, load, counts, nextBooking, cancel }
}
