<template>
  <base-layout>
    <form class="auth-form mx-auto my-4" @submit.prevent="submit">
      <h1 class="h3 mb-3">Вход</h1>

      <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

      <div class="mb-3">
        <label for="email" class="form-label">Email</label>
        <input type="email" class="form-control" id="email" autocomplete="email" v-model.trim="form.email" required>
      </div>

      <div class="mb-3">
        <label for="password" class="form-label">Пароль</label>
        <input type="password" class="form-control" id="password" minlength="4" autocomplete="current-password" v-model="form.password" required>
      </div>

      <button type="submit" class="btn btn-primary w-100" :disabled="isLoading">Войти</button>

      <p class="mt-3">
        Нет аккаунта?
        <router-link :to="{ name: 'register', query: $route.query }">Зарегистрироваться</router-link>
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
  name: 'LoginPage',

  components: { BaseLayout },

  setup() {
    const { isLoading, error, run } = useRequest()

    return { isLoading, error, run }
  },

  data() {
    return {
      form: {
        email: '',
        password: ''
      }
    }
  },

  methods: {
    ...mapActions(useAuthStore, ['login']),

    async submit() {
      const response = await this.run(() => this.login(this.form), 'Неверный email или пароль')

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
