<template>
  <form :id="id" @submit.prevent="submit">
    <div class="mb-3">
      <label for="date" class="form-label">Дата</label>
      <input type="date" class="form-control" id="date" :min="getToday()" v-model="form.reservation_date" required>
    </div>

    <div class="row">
      <div class="col-6 mb-3">
        <label for="start" class="form-label">Начало</label>
        <input type="time" class="form-control" id="start" v-model="form.reservation_start" required>
      </div>
      <div class="col-6 mb-3">
        <label for="end" class="form-label">Конец</label>
        <input type="time" class="form-control" id="end" v-model="form.reservation_end" required>
      </div>
    </div>

    <div class="mb-3">
      <label for="guests" class="form-label">Количество гостей</label>
      <input type="number" class="form-control" id="guests" min="1" v-model.number="form.guest_count" required>
    </div>

    <div class="mb-3">
      <label for="table" class="form-label">Столик</label>
      <select class="form-select" id="table" v-model.number="form.tableId" required>
        <option v-for="table in tables" :key="table.id" :value="table.id">
          {{ table.name }}, {{ table.place }}, мест: {{ table.seats }}
        </option>
      </select>
    </div>

    <div>
      <label for="notes" class="form-label">Комментарий</label>
      <textarea class="form-control" id="notes" rows="2" v-model.trim="form.notes"></textarea>
    </div>
  </form>
</template>

<script>
import useDateFormat from '@/composables/useDateFormat'

export default {
  name: 'BookingForm',

  props: {
    id: {
      type: String,
      required: true
    },
    tables: {
      type: Array,
      required: true
    }
  },

  emits: ['submit'],

  setup() {
    const { getToday } = useDateFormat()

    return { getToday }
  },

  data() {
    return {
      form: {
        reservation_date: '',
        reservation_start: '',
        reservation_end: '',
        guest_count: 2,
        tableId: this.tables[0]?.id,
        notes: ''
      }
    }
  },

  methods: {
    submit() {
      this.$emit('submit', { ...this.form })
    }
  }
}
</script>
