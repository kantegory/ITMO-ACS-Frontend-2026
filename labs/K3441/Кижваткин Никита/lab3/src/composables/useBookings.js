import { computed } from 'vue';
import { bookingsApi } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { useAsync } from './useAsync';

/** Статус брони для отображения: предстоящая, прошедшая или отменённая. */
export function bookingState(booking, now = new Date()) {
  if (booking.status === 'cancelled') return 'cancelled';
  return new Date(booking.startsAt) > now ? 'upcoming' : 'past';
}

/** Бронирования текущего пользователя: загрузка, отмена и выборка предстоящих. */
export function useBookings() {
  const auth = useAuthStore();
  const { data: bookings, loading, error, run } = useAsync(() => bookingsApi.list(), []);

  const upcoming = computed(() => bookings.value
    .filter((b) => bookingState(b) === 'upcoming')
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt)));

  async function cancel(id) {
    const updated = await bookingsApi.cancel(id);
    bookings.value = bookings.value.map((b) => (b.id === id ? updated : b));
  }

  return { bookings, upcoming, loading, error, load: run, cancel };
}
