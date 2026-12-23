<template>
  <base-layout>
    <router-link :to="{ name: 'restaurants' }">Назад к ресторанам</router-link>

    <request-status :is-loading="isLoading" :error="error" />

    <div v-if="restaurant" class="row mt-3">
      <div class="col-lg-8">
        <h1>{{ restaurant.name }}</h1>
        <p class="text-secondary">
          <base-icon name="location" />
          {{ restaurant.city }}, {{ restaurant.address }}
        </p>
        <p>
          {{ restaurant.cuisine }} кухня
          <restaurant-price :price="restaurant.price" />,
          <base-icon name="star" />
          рейтинг {{ restaurant.rating }}
        </p>
        <p>{{ restaurant.description }}</p>

        <div class="row">
          <div class="col-md-4 mb-3" v-for="photo in 3" :key="photo">
            <img src="/placeholder.svg" class="img-fluid rounded w-100 restaurant-page__photo" :alt="`Фото ресторана, ${photo}`">
          </div>
        </div>

        <h2 class="mt-4">Меню</h2>
        <menu-table :menu="restaurant.menu" />

        <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
          <h2 class="mb-0">Отзывы</h2>
          <button type="button" class="btn btn-outline-primary" @click="openModal('reviewModal')">Оставить отзыв</button>
        </div>

        <div aria-live="polite">
          <review-card v-for="review in restaurant.reviews" :key="review.id" :review="review" />
          <p v-if="!restaurant.reviews.length">Отзывов пока нет</p>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 card-title">Бронирование</h2>
            <p class="card-text">
              <base-icon name="clock" />
              Работаем с {{ restaurant.opening_time }} до {{ restaurant.closing_time }}
            </p>
            <button type="button" class="btn btn-primary" @click="openModal('bookingModal')">Забронировать столик</button>
          </div>
        </div>
      </div>

      <base-modal ref="bookingModal" id="bookingModal" title="Бронирование столика">
        <booking-form id="bookingForm" :tables="restaurant.tables" @submit="book" />

        <template #footer>
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
          <button type="submit" class="btn btn-primary" form="bookingForm">Забронировать</button>
        </template>
      </base-modal>

      <base-modal ref="reviewModal" id="reviewModal" title="Новый отзыв">
        <review-form id="reviewForm" @submit="sendReview" />

        <template #footer>
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
          <button type="submit" class="btn btn-primary" form="reviewForm">Отправить</button>
        </template>
      </base-modal>
    </div>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import useAuthStore from '@/stores/auth'
import useBookingsStore from '@/stores/bookings'
import useRestaurantsStore from '@/stores/restaurants'
import useRequest from '@/composables/useRequest'
import BaseLayout from '@/layouts/BaseLayout.vue'
import BaseIcon from '@/components/common/BaseIcon.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import RequestStatus from '@/components/common/RequestStatus.vue'
import RestaurantPrice from '@/components/restaurants/RestaurantPrice.vue'
import MenuTable from '@/components/restaurants/MenuTable.vue'
import ReviewCard from '@/components/restaurants/ReviewCard.vue'
import BookingForm from '@/components/restaurants/BookingForm.vue'
import ReviewForm from '@/components/restaurants/ReviewForm.vue'

export default {
  name: 'RestaurantPage',

  components: {
    BaseLayout,
    BaseIcon,
    BaseModal,
    RequestStatus,
    RestaurantPrice,
    MenuTable,
    ReviewCard,
    BookingForm,
    ReviewForm
  },

  props: {
    id: {
      type: String,
      required: true
    }
  },

  setup() {
    const { isLoading, error, run } = useRequest()

    return { isLoading, error, run }
  },

  computed: {
    ...mapState(useAuthStore, ['isAuth', 'user']),
    ...mapState(useRestaurantsStore, ['restaurant'])
  },

  watch: {
    id: {
      handler() {
        this.load()
      },
      immediate: true
    }
  },

  methods: {
    ...mapActions(useRestaurantsStore, ['loadRestaurant', 'createReview']),
    ...mapActions(useBookingsStore, ['createBooking']),

    async load() {
      await this.run(() => this.loadRestaurant(this.id), 'Ресторан не найден')

      if (this.restaurant) {
        document.title = `${this.restaurant.name} — Столик`
      }
    },

    openModal(name) {
      if (!this.isAuth) {
        this.$router.push({ name: 'login', query: { redirect: this.$route.fullPath } })
        return
      }

      this.$refs[name].show()
    },

    async book(booking) {
      const response = await this.run(
        () => this.createBooking({ ...booking, restaurantId: this.restaurant.id }),
        'Не удалось создать бронь'
      )

      await this.$refs.bookingModal.hide()

      if (response) {
        this.$router.push({ name: 'bookings' })
      }
    },

    async sendReview(review) {
      await this.run(
        () => this.createReview({ ...review, restaurantId: this.restaurant.id, userId: this.user.id, author: this.user.name }),
        'Не удалось отправить отзыв'
      )

      this.$refs.reviewModal.hide()
    }
  }
}
</script>

<style scoped>
.restaurant-page__photo {
  height: 220px;
  object-fit: cover;
}
</style>
