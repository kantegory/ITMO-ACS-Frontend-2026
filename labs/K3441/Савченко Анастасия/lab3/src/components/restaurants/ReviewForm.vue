<template>
  <form :id="id" @submit.prevent="submit">
    <div class="mb-3">
      <label for="rating" class="form-label">Оценка</label>
      <select class="form-select" id="rating" v-model.number="form.rating">
        <option v-for="rating in [5, 4, 3, 2, 1]" :key="rating" :value="rating">{{ rating }}</option>
      </select>
    </div>

    <div>
      <label for="comment" class="form-label">Отзыв</label>
      <textarea class="form-control" id="comment" rows="4" v-model.trim="form.comment" required></textarea>
    </div>
  </form>
</template>

<script>
export default {
  name: 'ReviewForm',

  props: {
    id: {
      type: String,
      required: true
    }
  },

  emits: ['submit'],

  data() {
    return {
      form: {
        rating: 5,
        comment: ''
      }
    }
  },

  methods: {
    submit() {
      this.$emit('submit', { ...this.form })
      this.form = { rating: 5, comment: '' }
    }
  }
}
</script>
