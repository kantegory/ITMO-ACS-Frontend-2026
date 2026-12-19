<script setup>
import { computed, ref } from 'vue';
import AsyncState from '@/components/AsyncState.vue';
import BaseModal from '@/components/BaseModal.vue';
import BookingsTable from '@/components/BookingsTable.vue';
import { bookingState, useBookings } from '@/composables/useBookings';
import { useFormat } from '@/composables/useFormat';
import { useToast } from '@/composables/useToast';

const {
  bookings, loading, error, load, cancel,
} = useBookings();
const toast = useToast();
const { formatDateTime } = useFormat();

const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'upcoming', label: 'Предстоящие' },
  { value: 'past', label: 'Прошедшие' },
  { value: 'cancelled', label: 'Отменённые' },
];
const filter = ref('all');
const visible = computed(() => bookings.value.filter((b) => filter.value === 'all' || bookingState(b) === filter.value));

const toCancel = ref(null);
const confirmOpen = computed({
  get: () => toCancel.value !== null,
  set: (v) => { if (!v) toCancel.value = null; },
});

async function confirmCancel() {
  try {
    await cancel(toCancel.value.id);
    toast.show('Бронь отменена');
  } catch (e) {
    toast.show(e.message, 'danger');
  } finally {
    toCancel.value = null;
  }
}

load();
</script>

<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="h3 mb-0">История бронирований</h1>
      <div class="btn-group" role="group" aria-label="Фильтр по статусу">
        <template v-for="f in FILTERS" :key="f.value">
          <input :id="`s-${f.value}`" v-model="filter" type="radio" class="btn-check" name="status" :value="f.value">
          <label class="btn btn-outline-secondary" :for="`s-${f.value}`">{{ f.label }}</label>
        </template>
      </div>
    </div>

    <div class="card shadow-sm">
      <AsyncState :loading="loading" :error="error">
        <BookingsTable :bookings="visible" @cancel="toCancel = $event" />
      </AsyncState>
    </div>

    <BaseModal v-model="confirmOpen" title="Отменить бронь?" size="sm">
      <div class="modal-body">
        {{ toCancel?.restaurantName }}, {{ toCancel && formatDateTime(toCancel.startsAt) }}. Ресторан освободит столик для других гостей.
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" @click="toCancel = null">Нет</button>
        <button type="button" class="btn btn-danger" @click="confirmCancel">Отменить бронь</button>
      </div>
    </BaseModal>
  </div>
</template>
