<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import { useApi } from '../composables/useApi.js';

const props = defineProps({ restaurantId: { type: String, required: true } });
const emit = defineEmits(['booked', 'login-required']);
const { post } = useApi();

const element = ref(null);
const dateInput = ref(null);
const today = ref('');
const date = ref('');
const time = ref('18:00');
const guests = ref(2);
const error = ref('');
const saving = ref(false);
let modal;
let trigger;

onMounted(() => {
  modal = new Modal(element.value);
  element.value.addEventListener('shown.bs.modal', () => dateInput.value.focus());
  element.value.addEventListener('hidden.bs.modal', () => trigger?.focus());
});

onBeforeUnmount(() => {
  modal.hide();
  modal.dispose();
});

function open() {
  today.value = new Date().toLocaleDateString('sv-SE');
  if (date.value < today.value) date.value = today.value;
  error.value = '';
  trigger = document.activeElement;
  modal.show();
}

defineExpose({ open });

async function submit() {
  error.value = '';

  if (new Date(date.value + 'T' + time.value) <= new Date()) {
    error.value = 'Выберите время в будущем.';
    return;
  }

  saving.value = true;
  try {
    await post('/bookings', {
      restaurantId: props.restaurantId,
      date: date.value,
      time: time.value,
      guests: guests.value,
    });
    modal.hide();
    emit('booked');
  } catch (requestError) {
    if (requestError.response?.status === 401) {
      emit('login-required');
      return;
    }
    error.value = requestError.response?.status === 400
      ? 'Проверьте дату, время и число гостей.'
      : 'Не удалось сохранить бронь. Попробуйте ещё раз.';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div ref="element" class="modal" tabindex="-1" aria-labelledby="booking-title" aria-hidden="true">
    <div class="modal-dialog">
      <form class="modal-content" @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="booking-title" class="modal-title fs-5">Бронирование столика</h2>
          <button type="button" class="btn-close" aria-label="Закрыть" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <p id="booking-hours" class="text-body-secondary">Столик можно забронировать с 12:00 до 21:30.</p>
          <div class="row g-3">
            <div class="col-sm-6">
              <label for="date" class="form-label">Дата</label>
              <input id="date" ref="dateInput" v-model="date" type="date" class="form-control" :min="today" required>
            </div>
            <div class="col-sm-6">
              <label for="time" class="form-label">Время</label>
              <input id="time" v-model="time" type="time" class="form-control" aria-describedby="booking-hours"
                min="12:00" max="21:30" step="1800" required>
            </div>
            <div class="col-sm-6">
              <label for="guests" class="form-label">Количество гостей</label>
              <input id="guests" v-model.number="guests" type="number" min="1" max="8" class="form-control" required>
            </div>
          </div>
          <p v-if="error" class="text-danger mt-3 mb-0" role="alert">{{ error }}</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Закрыть</button>
          <button type="submit" class="btn btn-primary" :disabled="saving">Забронировать</button>
        </div>
      </form>
    </div>
  </div>
</template>
