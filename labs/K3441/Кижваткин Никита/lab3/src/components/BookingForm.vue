<script setup>
import { reactive, ref } from 'vue';
import { bookingsApi } from '@/api';
import { useAuthStore } from '@/stores/auth';

const props = defineProps({ restaurant: { type: Object, required: true } });
const emit = defineEmits(['created', 'cancel']);

const auth = useAuthStore();
const today = new Date().toISOString().slice(0, 10);
const form = reactive({ date: today, time: '19:00', guests: 2, comment: '' });
const error = ref('');
const validated = ref(false);
const sending = ref(false);

async function submit(event) {
  validated.value = true;
  error.value = '';
  if (!event.target.checkValidity()) return;

  const startsAt = `${form.date}T${form.time}:00`;
  if (new Date(startsAt) <= new Date()) {
    error.value = 'Выберите время в будущем.';
    return;
  }

  sending.value = true;
  try {
    const booking = await bookingsApi.create({
      userId: auth.user.id,
      restaurantId: props.restaurant.id,
      restaurantName: props.restaurant.name,
      startsAt,
      guests: form.guests,
      comment: form.comment.trim(),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    });
    emit('created', booking);
  } catch (e) {
    error.value = e.message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <form novalidate :class="{ 'was-validated': validated }" @submit.prevent="submit">
    <div class="modal-body">
      <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
      <div class="row g-2">
        <div class="col-6">
          <label class="form-label" for="b-date">Дата</label>
          <input id="b-date" v-model="form.date" class="form-control" type="date" :min="today" required>
        </div>
        <div class="col-6">
          <label class="form-label" for="b-time">Время</label>
          <input id="b-time" v-model="form.time" class="form-control" type="time" min="10:00" max="23:00" required>
          <div class="invalid-feedback">С 10:00 до 23:00.</div>
        </div>
        <div class="col-12">
          <label class="form-label" for="b-guests">Гостей</label>
          <input id="b-guests" v-model.number="form.guests" class="form-control" type="number" min="1" :max="Math.min(20, restaurant.capacity)" required>
          <div class="invalid-feedback">От 1 до {{ Math.min(20, restaurant.capacity) }} гостей.</div>
        </div>
        <div class="col-12">
          <label class="form-label" for="b-comment">Комментарий</label>
          <textarea id="b-comment" v-model="form.comment" class="form-control" rows="2" placeholder="Например, столик у окна" />
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline-secondary" @click="emit('cancel')">Отмена</button>
      <button type="submit" class="btn btn-accent" :disabled="sending">Забронировать</button>
    </div>
  </form>
</template>
