<template>
  <base-layout>
    <form class="auth-form mx-auto my-4" @submit.prevent="submit">
      <h1 class="h3 mb-3">Регистрация</h1>

      <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

      <div class="mb-3">
        <label for="name" class="form-label">Имя</label>
        <input type="text" class="form-control" id="name" autocomplete="name" v-model.trim="form.name" required>
      </div>

      <div class="mb-3">
        <label for="email" class="form-label">Email</label>
        <input type="email" class="form-control" id="email" autocomplete="email" v-model.trim="form.email" required>
      </div>

      <div class="mb-3">
        <label for="phone" class="form-label">Телефон</label>
        <input type="tel" class="form-control" id="phone" autocomplete="tel" v-model.trim="form.phone_num" required>
      </div>

      <div class="mb-3">
        <label for="password" class="form-label">Пароль</label>
        <input type="password" class="form-control" id="password" minlength="4" autocomplete="new-password" v-model="form.password" required>
      </div>

      <button type="submit" class="btn btn-primary w-100" :disabled="isLoading">Зарегистрироваться</button>

      <p class="mt-3">
        Уже есть аккаунт?
        <router-link :to="{ name: 'login', query: $route.query }">Войти</router-link>
      </p>
    </form>
  </base-layout>
</template>

<script>
import { mapActions } from 'pinia'

import useAuthStore from '@/stores/auth'
import useRequest from '@/composables/useRequest'
import BaseLayout from '@/layouts/BaseLayout.vue'

export default {
  name: 'RegisterPage',

  components: { BaseLayout },

  setup() {
    const { isLoading, error, run } = useRequest()

    return { isLoading, error, run }
  },

  data() {
    return {
      form: {
        name: '',
        email: '',
        phone_num: '',
        password: ''
      }
    }
  },

  methods: {
    ...mapActions(useAuthStore, ['register']),

    async submit() {
      const response = await this.run(() => this.register(this.form), 'Пользователь с таким email уже зарегистрирован')

      if (response) {
        this.$router.push(this.$route.query.redirect || { name: 'restaurants' })
      }
    }
  }
}
</script>

<style scoped>
.auth-form {
  max-width: 400px;
}
</style>
