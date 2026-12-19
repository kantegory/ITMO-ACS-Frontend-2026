<script setup>
import { bookingState } from '@/composables/useBookings';
import { useFormat } from '@/composables/useFormat';

defineProps({ bookings: { type: Array, required: true } });
const emit = defineEmits(['cancel']);
const { formatDateTime } = useFormat();

const BADGES = {
  upcoming: { cls: 'text-bg-success', text: 'Подтверждена' },
  past: { cls: 'text-bg-secondary', text: 'Завершена' },
  cancelled: { cls: 'text-bg-danger', text: 'Отменена' },
};
</script>

<template>
  <div class="table-responsive">
    <table class="table align-middle mb-0">
      <caption class="visually-hidden">Ваши бронирования</caption>
      <thead>
        <tr>
          <th scope="col">Ресторан</th>
          <th scope="col">Дата и время</th>
          <th scope="col">Гостей</th>
          <th scope="col">Статус</th>
          <th scope="col"><span class="visually-hidden">Действия</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!bookings.length">
          <td colspan="5" class="text-center text-muted-tb py-4">Бронирований нет.</td>
        </tr>
        <tr v-for="b in bookings" :key="b.id">
          <td>
            <RouterLink class="text-reset fw-semibold" :to="{ name: 'restaurant', params: { id: b.restaurantId } }">{{ b.restaurantName }}</RouterLink>
            <div v-if="b.comment" class="small text-muted-tb">{{ b.comment }}</div>
          </td>
          <td><time :datetime="b.startsAt">{{ formatDateTime(b.startsAt) }}</time></td>
          <td>{{ b.guests }}</td>
          <td><span class="badge" :class="BADGES[bookingState(b)].cls">{{ BADGES[bookingState(b)].text }}</span></td>
          <td class="text-end">
            <button
              v-if="bookingState(b) === 'upcoming'"
              class="btn btn-sm btn-outline-danger"
              :aria-label="`Отменить бронь в ${b.restaurantName}`"
              @click="emit('cancel', b)"
            >
              Отменить
            </button>
            <RouterLink v-else class="btn btn-sm btn-outline-secondary" :to="{ name: 'restaurant', params: { id: b.restaurantId } }">Повторить</RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
