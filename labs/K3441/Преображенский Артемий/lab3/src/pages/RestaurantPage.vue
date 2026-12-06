<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import SelectField from '../components/SelectField.vue';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';
import { cuisines, prices, photo, imageFallback } from '../visit.js';

const route = useRoute();
const router = useRouter();
const id = String(route.query.restaurant || route.query.id || '');
const { loading, error, errorElement, run } = useRequest();
const restaurant = ref(null);
const menu = ref([]);
const reviews = ref([]);
const rating = ref(5);
const reviewText = ref('');
const { loading: saving, error: reviewError, run: save } = useRequest();
const ownReview = computed(() =>
  reviews.value.some((review) => review.user_id === api.getSession()?.user.id),
);
const activeTab = computed(() => (route.hash === '#reviews' ? 'reviews' : 'menu'));
function load() {
  if (!id) return router.replace('/');
  return run(async () => {
    const [details, dishes, comments] = await Promise.all([
      api.restaurant(id), api.menu(id), api.reviews(id),
    ]);
    restaurant.value = details;
    menu.value = dishes;
    reviews.value = comments;
  });
}
function selectTab(name) {
  router.replace({ path: route.path, query: route.query, hash: `#${name}` });
}
async function tabKeys(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const name =
    event.key === 'Home'
      ? 'menu'
      : event.key === 'End'
        ? 'reviews'
        : activeTab.value === 'menu'
          ? 'reviews'
          : 'menu';
  await router.replace({ path: route.path, query: route.query, hash: `#${name}` });
  await nextTick();
  document.querySelector(`#${name}-tab`).focus();
}
function submitReview() {
  if (!reviewText.value) return;
  save(async () => {
    const review = await api.createReview(id, { rating: rating.value, text: reviewText.value });
    reviews.value.unshift({ ...review, author_name: api.getSession().user.full_name });
  });
}
onMounted(load);
</script>

<template>
  <p v-if="loading" class="my-4" role="status">Загружаем ресторан...</p>
  <p v-if="error" ref="errorElement" class="my-4 text-danger" role="alert" tabindex="-1">
    {{ error }}
  </p>
  <button
    v-if="error"
    class="btn btn-outline-primary mb-4"
    type="button"
    :disabled="loading"
    @click="load"
  >
    Повторить
  </button>
  <RouterLink class="small-copy back-link d-inline-block" to="/">← Все рестораны</RouterLink>
  <div v-if="restaurant && !loading && !error">
    <div class="restaurant-heading">
      <div>
        <p class="eyebrow">
          {{ restaurant.city }} ·
          {{ cuisines[restaurant.cuisine_type] || restaurant.cuisine_type }} ·
          {{ prices[restaurant.price_category] }}
        </p>
        <h1>{{ restaurant.name }}</h1>
        <p class="mb-0">{{ restaurant.description }}</p>
        <p class="small-copy muted mt-3 mb-0">{{ restaurant.address }}</p>
      </div>
      <RouterLink
        class="btn btn-primary flex-shrink-0"
        :to="{ path: '/tables', query: { restaurant: id } }"
        >Выбрать столик</RouterLink
      >
    </div>
    <img
      class="restaurant-photo"
      :src="photo(restaurant.photos?.[0])"
      :alt="`Интерьер ${restaurant.name}`"
      @error="imageFallback"
    />
    <ul class="nav nav-tabs" role="tablist" aria-label="О ресторане" @keydown="tabKeys">
      <li class="nav-item" role="presentation">
        <button
          id="menu-tab"
          class="nav-link"
          :class="{ active: activeTab === 'menu' }"
          type="button"
          role="tab"
          aria-controls="menu"
          :aria-selected="activeTab === 'menu'"
          :tabindex="activeTab === 'menu' ? 0 : -1"
          @click="selectTab('menu')"
        >
          Меню
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button
          id="reviews-tab"
          class="nav-link"
          :class="{ active: activeTab === 'reviews' }"
          type="button"
          role="tab"
          aria-controls="reviews"
          :aria-selected="activeTab === 'reviews'"
          :tabindex="activeTab === 'reviews' ? 0 : -1"
          @click="selectTab('reviews')"
        >
          Отзывы
        </button>
      </li>
    </ul>
    <div class="tab-content">
      <section
        v-show="activeTab === 'menu'"
        id="menu"
        role="tabpanel"
        aria-labelledby="menu-tab"
        tabindex="0"
      >
        <h2 class="mb-4">Меню</h2>
        <p v-if="!menu.length">Меню пока не добавлено.</p>
        <article v-for="item in menu" :key="item.id" class="menu-item">
          <div>
            <h3>{{ item.name }}</h3>
            <p>{{ item.description }}{{ item.is_available ? '' : ' Сейчас недоступно.' }}</p>
          </div>
          <strong>{{ item.price }} ₽</strong>
        </article>
      </section>
      <section
        v-show="activeTab === 'reviews'"
        id="reviews"
        role="tabpanel"
        aria-labelledby="reviews-tab"
        tabindex="0"
      >
        <h2 class="mb-4">Отзывы</h2>
        <p v-if="!reviews.length">Отзывов пока нет.</p>
        <article v-for="review in reviews" :key="review.id" class="review">
          <div class="d-flex justify-content-between mb-3">
            <strong>{{ review.author_name || 'Гость ресторана' }}</strong
            ><span>{{ review.rating }} / 5</span>
          </div>
          <p class="mb-0">{{ review.text }}</p>
        </article>
        <form v-if="!ownReview" class="mt-4 col-lg-6" @submit.prevent="submitReview">
          <fieldset :disabled="saving">
            <legend class="h4">Оставить отзыв</legend>
            <label class="form-label" for="review-rating">Оценка</label>
            <SelectField class="mb-3">
              <select id="review-rating" v-model.number="rating" class="form-select">
                <option v-for="value in 5" :key="value" :value="value">{{ value }}</option>
              </select>
            </SelectField>
            <label class="form-label" for="review-text">Отзыв</label>
            <textarea id="review-text" v-model.trim="reviewText" class="form-control mb-3" rows="3" required></textarea>
            <button class="btn btn-primary" type="submit" :disabled="!reviewText">Отправить отзыв</button>
          </fieldset>
        </form>
        <p v-if="reviewError" class="mt-3 text-danger" role="alert">{{ reviewError }}</p>
      </section>
    </div>
  </div>
</template>
