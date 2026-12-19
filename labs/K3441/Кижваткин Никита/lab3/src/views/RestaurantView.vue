<script setup>
import { computed, ref, watch } from 'vue';
import { restaurantsApi } from '@/api';
import AsyncState from '@/components/AsyncState.vue';
import BaseModal from '@/components/BaseModal.vue';
import BookingForm from '@/components/BookingForm.vue';
import MenuList from '@/components/MenuList.vue';
import PhotoCarousel from '@/components/PhotoCarousel.vue';
import PriceLevel from '@/components/PriceLevel.vue';
import RatingBadge from '@/components/RatingBadge.vue';
import ReviewForm from '@/components/ReviewForm.vue';
import ReviewList from '@/components/ReviewList.vue';
import SvgIcon from '@/components/SvgIcon.vue';
import { useAsync } from '@/composables/useAsync';
import { useFormat } from '@/composables/useFormat';
import { useToast } from '@/composables/useToast';
import { useAuthStore } from '@/stores/auth';

const props = defineProps({ id: { type: Number, required: true } });

const auth = useAuthStore();
const toast = useToast();
const { cuisineName, plural } = useFormat();
const { data: restaurant, loading, error, run } = useAsync(restaurantsApi.get);

const tab = ref('menu');
const bookingOpen = ref(false);

watch(() => props.id, (id) => run(id), { immediate: true });
watch(restaurant, (r) => { if (r) document.title = `${r.name} — TableBook`; });

const rating = computed(() => {
  const reviews = restaurant.value?.reviews ?? [];
  if (!reviews.length) return restaurant.value?.rating;
  return (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
});

const loginLink = computed(() => ({ name: 'login', query: { next: `/restaurants/${props.id}` } }));

function onReview(review) {
  restaurant.value = { ...restaurant.value, reviews: [...restaurant.value.reviews, review] };
}

function onBooked() {
  bookingOpen.value = false;
  toast.show('Столик забронирован! Детали — в разделе «Мои брони».');
}
</script>

<template>
  <div class="container py-4">
    <AsyncState :loading="loading" :error="error">
      <template v-if="restaurant">
        <nav aria-label="Хлебные крошки">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><RouterLink :to="{ name: 'search' }">Рестораны</RouterLink></li>
            <li class="breadcrumb-item active" aria-current="page">{{ restaurant.name }}</li>
          </ol>
        </nav>

        <div class="row g-4">
          <div class="col-lg-8">
            <PhotoCarousel :photos="restaurant.photos" />

            <h1 class="h2">{{ restaurant.name }}</h1>
            <p class="d-flex flex-wrap gap-3 text-muted-tb">
              <RatingBadge :value="rating" />
              <span><SvgIcon name="pin" /> {{ restaurant.city }}, {{ restaurant.address }}</span>
              <span class="badge text-bg-secondary align-self-center">{{ cuisineName(restaurant.cuisine) }}</span>
              <PriceLevel :level="restaurant.price_level" />
            </p>
            <p>{{ restaurant.description }}</p>

            <ul class="nav nav-tabs mt-4" role="tablist">
              <li class="nav-item" role="presentation">
                <button id="menu-tab" class="nav-link" :class="{ active: tab === 'menu' }" type="button" role="tab" aria-controls="menu-panel" :aria-selected="tab === 'menu'" @click="tab = 'menu'">Меню</button>
              </li>
              <li class="nav-item" role="presentation">
                <button id="reviews-tab" class="nav-link" :class="{ active: tab === 'reviews' }" type="button" role="tab" aria-controls="reviews-panel" :aria-selected="tab === 'reviews'" @click="tab = 'reviews'">
                  Отзывы ({{ restaurant.reviews.length }})
                </button>
              </li>
            </ul>
            <div class="card border-top-0 rounded-top-0 p-3 mb-4">
              <div v-show="tab === 'menu'" id="menu-panel" role="tabpanel" aria-labelledby="menu-tab">
                <MenuList :items="restaurant.menuItems" />
              </div>
              <div v-show="tab === 'reviews'" id="reviews-panel" role="tabpanel" aria-labelledby="reviews-tab">
                <ReviewList :reviews="restaurant.reviews" />
                <hr>
                <ReviewForm v-if="auth.isAuthenticated" :restaurant-id="restaurant.id" @created="onReview" />
                <p v-else class="mb-0"><RouterLink class="text-accent" :to="loginLink">Войдите</RouterLink>, чтобы оставить отзыв.</p>
              </div>
            </div>
          </div>

          <aside class="col-lg-4">
            <div class="card shadow-sm filters">
              <div class="card-body">
                <h2 class="h5">Забронировать столик</h2>
                <p class="small text-muted-tb">
                  Вместимость зала — {{ restaurant.capacity }} {{ plural(restaurant.capacity, 'гость', 'гостя', 'гостей') }}. Бронь подтверждается сразу.
                </p>
                <button v-if="auth.isAuthenticated" class="btn btn-accent w-100" type="button" @click="bookingOpen = true">
                  <SvgIcon name="calendar" /> Выбрать время
                </button>
                <RouterLink v-else class="btn btn-accent w-100" :to="loginLink">Войдите, чтобы забронировать</RouterLink>
              </div>
            </div>
          </aside>
        </div>

        <BaseModal v-model="bookingOpen" :title="`Бронирование: ${restaurant.name}`">
          <BookingForm :restaurant="restaurant" @created="onBooked" @cancel="bookingOpen = false" />
        </BaseModal>
      </template>
    </AsyncState>
  </div>
</template>
