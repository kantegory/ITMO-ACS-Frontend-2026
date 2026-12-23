<template>
  <header>
    <nav class="navbar navbar-expand-md bg-body-tertiary" aria-label="Основное меню">
      <div class="container">
        <router-link class="navbar-brand" :to="{ name: 'restaurants' }">Столик</router-link>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Меню"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <router-link class="nav-link" exact-active-class="active" :to="{ name: 'restaurants' }">Рестораны</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" active-class="active" :to="{ name: 'bookings' }">Мои брони</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" active-class="active" :to="{ name: 'profile' }">Личный кабинет</router-link>
            </li>
          </ul>

          <button
            class="btn btn-outline-dark me-2"
            type="button"
            :aria-pressed="isDark"
            @click="toggleTheme"
          >
            <base-icon :name="isDark ? 'sun' : 'moon'" />
            {{ isDark ? 'Светлая тема' : 'Тёмная тема' }}
          </button>

          <button
            v-if="isAuth"
            class="btn btn-outline-dark"
            type="button"
            @click="exit"
          >
            <base-icon name="logout" />
            Выйти
          </button>

          <router-link v-else class="btn btn-outline-dark" :to="{ name: 'login' }">
            <base-icon name="login" />
            Войти
          </router-link>
        </div>
      </div>
    </nav>
  </header>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import useAuthStore from '@/stores/auth'
import useTheme from '@/composables/useTheme'
import BaseIcon from '@/components/common/BaseIcon.vue'

export default {
  name: 'AppHeader',

  components: { BaseIcon },

  setup() {
    const { isDark, toggleTheme } = useTheme()

    return { isDark, toggleTheme }
  },

  computed: {
    ...mapState(useAuthStore, ['isAuth'])
  },

  methods: {
    ...mapActions(useAuthStore, ['logout']),

    exit() {
      this.logout()
      this.$router.push({ name: 'login' })
    }
  }
}
</script>
