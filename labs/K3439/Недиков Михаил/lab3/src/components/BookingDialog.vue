<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppIcon from './AppIcon.vue';
import RequestError from './RequestError.vue';
import { bookingApi } from '../api/booking.js';
import { useSession } from '../composables/useSession.js';
import { formatTime, localDate, visitDate } from '../format.js';
import { bookingLogin } from '../navigation.js';

const props = defineProps({ restaurant: { type: Object, required: true } });
defineEmits(['close']);

const router = useRouter();
const { user, sessionError, ensureSession, forgetSession } = useSession();
const dialog = useTemplateRef('dialog');
const dateField = useTemplateRef('dateField');
const today = ref('');
const date = ref('');
const time = ref('');
const guests = ref(2);
const error = ref('');
const pending = ref(false);
const now = ref(new Date());

const slots = [];
for (let hour = props.restaurant.opens; hour < props.restaurant.closes; hour += 1) {
  slots.push(formatTime(hour), formatTime(hour, 30));
}
const available = computed(() => slots.filter(slot => visitDate(date.value, slot) > now.value));
const loginLink = computed(() => bookingLogin(props.restaurant.id));

watch(available, options => {
  if (!options.includes(time.value)) time.value = options[0] ?? '';
});

function checkSession() {
  return ensureSession().catch(() => {});
}

async function open() {
  now.value = new Date();
  today.value = localDate(now.value);
  if (!date.value || date.value < today.value) date.value = today.value;
  error.value = '';
  if (!dialog.value.open) dialog.value.showModal();
  await checkSession();
  await nextTick();
  if (dialog.value?.open && dialog.value.contains(document.activeElement)
      && document.activeElement === dialog.value.querySelector('.modal-close')) {
    dateField.value?.focus();
  }
}

async function submit() {
  if (pending.value) return;
  now.value = new Date();
  if (!available.value.includes(time.value)) {
    error.value = 'Выберите дату и время предстоящего визита.';
    return;
  }

  pending.value = true;
  error.value = '';
  try {
    await bookingApi.book({ restaurantId: props.restaurant.id, date: date.value, time: time.value, guests: guests.value });
    if (dialog.value) await router.replace({ name: 'account', query: { booked: '1' } });
  } catch (failure) {
    if (failure.status === 401) {
      forgetSession();
      if (dialog.value) await router.replace(loginLink.value);
    } else {
      error.value = failure.message;
    }
  } finally {
    pending.value = false;
  }
}

defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" class="booking-dialog" aria-labelledby="booking-title" aria-describedby="booking-restaurant" closedby="any"
          @close="$emit('close')">
    <div class="modal-header">
      <h2 id="booking-title" class="modal-title">Забронировать столик</h2>
      <button class="btn modal-close" type="button" aria-label="Закрыть" @click="dialog.close()">
        <AppIcon name="close" />
      </button>
    </div>
    <div class="modal-body">
      <p id="booking-restaurant" class="modal-restaurant">{{ restaurant.name }}</p>
      <form v-if="user" @submit.prevent="submit" @input="error = ''">
        <div class="row g-3">
          <div class="col-sm-6">
            <label class="form-label" for="booking-date">Дата</label>
            <input id="booking-date" ref="dateField" v-model="date" class="form-control" type="date" :min="today" required
                   @input="now = new Date()">
          </div>
          <div class="col-sm-6">
            <label class="form-label" for="booking-time">Время</label>
            <select id="booking-time" v-model="time" class="form-select" :disabled="!available.length"
                    aria-describedby="booking-time-hint" required>
              <option v-if="!available.length" value="">Нет доступного времени</option>
              <option v-for="slot in available" :key="slot" :value="slot">{{ slot }}</option>
            </select>
          </div>
          <p id="booking-time-hint" class="col-12 booking-time-hint" role="status">
            {{ !available.length ? 'На эту дату нет свободного времени. Выберите другую дату.' : '' }}
          </p>
          <div class="col-12">
            <label class="form-label" for="booking-guests">Количество гостей</label>
            <select id="booking-guests" v-model.number="guests" class="form-select" required>
              <option v-for="count in 6" :key="count" :value="count">{{ count }}</option>
            </select>
          </div>
        </div>
        <p class="form-message mt-3" role="alert">{{ error }}</p>
        <button class="btn btn-olive w-100 mt-4" type="submit" :disabled="pending || !available.length">
          {{ pending ? 'Сохраняем бронирование…' : 'Подтвердить бронирование' }}
        </button>
      </form>
      <div v-else-if="user === null">
        <p>Войдите, чтобы сохранить бронирование в личном кабинете.</p>
        <RouterLink class="btn btn-olive w-100" :to="loginLink">Войти</RouterLink>
      </div>
      <RequestError v-else-if="sessionError" :message="sessionError.message" @retry="checkSession" />
      <p v-else role="status">Проверяем вход…</p>
    </div>
  </dialog>
</template>
