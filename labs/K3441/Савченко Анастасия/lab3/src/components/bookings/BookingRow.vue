<template>
  <tr>
    <td>
      <router-link :to="{ name: 'restaurant', params: { id: booking.restaurant.id } }">
        {{ booking.restaurant.name }}
      </router-link>
    </td>
    <td>{{ formatDate(booking.reservation_date) }}</td>
    <td>{{ booking.reservation_start }}-{{ booking.reservation_end }}</td>
    <td>{{ booking.guest_count }}</td>
    <td>{{ booking.table.name }}</td>
    <td><status-badge :status="booking.status" /></td>
    <td>
      <button
        v-if="canCancel"
        type="button"
        class="btn btn-sm btn-outline-danger"
        :aria-label="`Отменить бронь: ${booking.restaurant.name}, ${formatDate(booking.reservation_date)}`"
        @click="$emit('cancel', booking.id)"
      >
        Отменить
      </button>
    </td>
  </tr>
</template>

<script>
import useDateFormat from '@/composables/useDateFormat'
import StatusBadge from '@/components/common/StatusBadge.vue'

export default {
  name: 'BookingRow',

  components: { StatusBadge },

  props: {
    booking: {
      type: Object,
      required: true
    }
  },

  emits: ['cancel'],

  setup() {
    const { formatDate, getToday } = useDateFormat()

    return { formatDate, getToday }
  },

  computed: {
    canCancel() {
      return this.booking.status !== 'cancelled' && this.booking.reservation_date >= this.getToday()
    }
  }
}
</script>
