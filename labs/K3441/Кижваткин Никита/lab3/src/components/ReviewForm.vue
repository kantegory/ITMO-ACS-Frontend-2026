<script setup>
import { reactive, ref } from 'vue';
import { reviewsApi } from '@/api';
import { useToast } from '@/composables/useToast';
import { useAuthStore } from '@/stores/auth';

const props = defineProps({ restaurantId: { type: Number, required: true } });
const emit = defineEmits(['created']);

const auth = useAuthStore();
const toast = useToast();
const form = reactive({ rating: 5, text: '' });
const sending = ref(false);

async function submit() {
  sending.value = true;
  try {
    const review = await reviewsApi.create({
      restaurantId: props.restaurantId,
      userId: auth.user.id,
      userName: auth.displayName,
      rating: form.rating,
      text: form.text.trim(),
      createdAt: new Date().toISOString(),
    });
    emit('created', review);
    Object.assign(form, { rating: 5, text: '' });
    toast.show('Спасибо за отзыв!');
  } catch (e) {
    toast.show(e.message, 'danger');
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="submit">
    <h3 class="h6">Оставить отзыв</h3>
    <div class="row g-2">
      <div class="col-sm-3">
        <label class="visually-hidden" for="review-rating">Оценка</label>
        <select id="review-rating" v-model.number="form.rating" class="form-select">
          <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }} ★</option>
        </select>
      </div>
      <div class="col-sm-9">
        <label class="visually-hidden" for="review-text">Текст отзыва</label>
        <input id="review-text" v-model="form.text" class="form-control" placeholder="Ваши впечатления" required maxlength="500">
      </div>
    </div>
    <button class="btn btn-outline-secondary btn-sm mt-2" type="submit" :disabled="sending">Отправить</button>
  </form>
</template>
