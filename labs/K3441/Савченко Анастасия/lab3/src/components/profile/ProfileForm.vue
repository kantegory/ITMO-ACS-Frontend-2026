<template>
  <form :id="id" @submit.prevent="submit">
    <div class="mb-3">
      <label for="name" class="form-label">Имя</label>
      <input type="text" class="form-control" id="name" autocomplete="name" v-model.trim="form.name" required>
    </div>

    <div class="mb-3">
      <label for="email" class="form-label">Email</label>
      <input type="email" class="form-control" id="email" autocomplete="email" v-model.trim="form.email" required>
    </div>

    <div>
      <label for="phone" class="form-label">Телефон</label>
      <input type="tel" class="form-control" id="phone" autocomplete="tel" v-model.trim="form.phone_num" required>
    </div>
  </form>
</template>

<script>
export default {
  name: 'ProfileForm',

  props: {
    id: {
      type: String,
      required: true
    },
    user: {
      type: Object,
      required: true
    }
  },

  emits: ['submit'],

  data() {
    return {
      form: {
        name: this.user.name,
        email: this.user.email,
        phone_num: this.user.phone_num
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
