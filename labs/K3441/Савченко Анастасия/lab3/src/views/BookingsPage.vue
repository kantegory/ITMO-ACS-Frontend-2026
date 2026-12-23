<template>
  <base-layout>
    <h1 class="mb-4">История бронирований</h1>

    <request-status :is-loading="isLoading" :error="error" />

    <div class="table-responsive">
      <table class="table align-middle">
        <caption class="visually-hidden">Мои бронирования</caption>
        <thead>
          <tr>
            <th scope="col">Ресторан</th>
            <th scope="col">Дата</th>
            <th scope="col">Время</th>
            <th scope="col">Гостей</th>
            <th scope="col">Столик</th>
            <th scope="col">Статус</th>
            <th scope="col"><span class="visually-hidden">Действия</span></th>
          </tr>
        </thead>
        <tbody aria-live="polite">
          <booking-row v-for="booking in bookings" :key="booking.id" :booking="booking" @cancel="askCancel" />
          <tr v-if="!bookings.length">
            <td colspan="7">Броней пока нет</td>
          </tr>
        </tbody>
      </table>
    </div>

    <base-modal ref="cancelModal" id="cancelModal" title="Отмена брони">
      Вы точно хотите отменить бронь?

      <template #footer>
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Нет</button>
        <button type="button" class="btn btn-danger" @click="cancel">Да, отменить</button>
      </template>
    </base-modal>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import useBookingsStore from '@/stores/bookings'
import useRequest from '@/composables/useRequest'
import BaseLayout from '@/layouts/BaseLayout.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import RequestStatus from '@/components/common/RequestStatus.vue'
import BookingRow from '@/components/bookings/BookingRow.vue'

export default {
  name: 'BookingsPage',

  components: { BaseLayout, BaseModal, RequestStatus, BookingRow },

  setup() {
    const { isLoading, error, run } = useRequest()

    return { isLoading, error, run }
  },

  data() {
    return {
      selectedId: null
    }
  },

  computed: {
    ...mapState(useBookingsStore, ['bookings'])
  },

  mounted() {
    this.run(() => this.loadBookings(), 'Не удалось загрузить брони')
  },

  methods: {
    ...mapActions(useBookingsStore, ['loadBookings', 'cancelBooking']),

    askCancel(id) {
      this.selectedId = id
      this.$refs.cancelModal.show()
    },

    async cancel() {
      this.$refs.cancelModal.hide()

      await this.run(() => this.cancelBooking(this.selectedId), 'Не удалось отменить бронь')
    }
  }
}
</script>
