<template>
  <base-layout>
    <h1 class="mb-4">Личный кабинет</h1>

    <request-status :is-loading="isLoading" :error="error" />

    <div v-if="user" class="row">
      <div class="col-md-6 col-lg-4 mb-4">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 card-title">{{ user.name }}</h2>
            <p class="card-text mb-1">Email: {{ user.email }}</p>
            <p class="card-text">Телефон: {{ user.phone_num }}</p>
            <button type="button" class="btn btn-outline-primary" @click="$refs.profileModal.show()">Редактировать</button>
          </div>
        </div>
      </div>

      <div class="col-md-6 col-lg-8">
        <h2 class="h4">Ближайшие брони</h2>

        <ul class="list-group mb-3" aria-live="polite">
          <li class="list-group-item" v-for="booking in upcoming" :key="booking.id">
            <base-icon name="calendar" />
            <router-link :to="{ name: 'restaurant', params: { id: booking.restaurantId } }">{{ booking.restaurant.name }}</router-link>,
            {{ formatDate(booking.reservation_date) }}, {{ booking.reservation_start }}-{{ booking.reservation_end }},
            гостей: {{ booking.guest_count }}
            <status-badge :status="booking.status" />
          </li>
          <li v-if="!upcoming.length" class="list-group-item">Броней пока нет</li>
        </ul>

        <router-link class="btn btn-primary" :to="{ name: 'bookings' }">Все брони</router-link>
      </div>
    </div>

    <base-modal v-if="user" ref="profileModal" id="profileModal" title="Редактирование профиля">
      <profile-form id="profileForm" :key="user.email + user.name + user.phone_num" :user="user" @submit="save" />

      <template #footer>
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
        <button type="submit" class="btn btn-primary" form="profileForm">Сохранить</button>
      </template>
    </base-modal>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import useAuthStore from '@/stores/auth'
import useBookingsStore from '@/stores/bookings'
import useDateFormat from '@/composables/useDateFormat'
import useRequest from '@/composables/useRequest'
import BaseLayout from '@/layouts/BaseLayout.vue'
import BaseIcon from '@/components/common/BaseIcon.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import RequestStatus from '@/components/common/RequestStatus.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ProfileForm from '@/components/profile/ProfileForm.vue'

export default {
  name: 'ProfilePage',

  components: { BaseLayout, BaseIcon, BaseModal, RequestStatus, StatusBadge, ProfileForm },

  setup() {
    const { formatDate, getToday } = useDateFormat()
    const { isLoading, error, run } = useRequest()

    return { formatDate, getToday, isLoading, error, run }
  },

  computed: {
    ...mapState(useAuthStore, ['user']),
    ...mapState(useBookingsStore, ['upcoming'])
  },

  mounted() {
    this.run(() => Promise.all([this.loadUser(), this.loadUpcoming(this.getToday())]))
  },

  methods: {
    ...mapActions(useAuthStore, ['loadUser', 'updateUser']),
    ...mapActions(useBookingsStore, ['loadUpcoming']),

    async save(data) {
      await this.run(() => this.updateUser(data), 'Не удалось сохранить профиль')

      this.$refs.profileModal.hide()
    }
  }
}
</script>
