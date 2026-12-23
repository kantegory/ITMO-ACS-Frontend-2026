import { defineStore } from 'pinia'
import { authApi, usersApi } from '@/api'

const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    user: null
  }),

  getters: {
    isAuth: (state) => Boolean(state.token)
  },

  actions: {
    saveAuth({ accessToken, user }) {
      this.token = accessToken
      this.user = user
    },

    async login(data) {
      const response = await authApi.login(data)

      this.saveAuth(response.data)

      return response
    },

    async register(data) {
      const response = await authApi.register(data)

      this.saveAuth(response.data)

      return response
    },

    async loadUser() {
      const response = await usersApi.getById(this.user.id)
      const { name, email, phone_num } = response.data

      this.user = { ...this.user, name, email, phone_num }

      return response
    },

    async updateUser(data) {
      const response = await usersApi.update(this.user.id, data)

      this.user = { ...this.user, ...data }

      return response
    },

    logout() {
      this.token = null
      this.user = null
    }
  }
})

export default useAuthStore
