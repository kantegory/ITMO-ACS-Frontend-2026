import { defineStore } from 'pinia'
import { loginUser, registerUser } from '@/api/auth'

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('bluestayUser') || 'null')
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('bluestayToken'),
    user: readSavedUser()
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user)
  },

  actions: {
    saveAuthData(data) {
      this.token = data.accessToken
      this.user = data.user

      localStorage.setItem('bluestayToken', this.token)
      localStorage.setItem('bluestayUser', JSON.stringify(this.user))

      sessionStorage.removeItem('bluestayLoggedIn')
    },

    async login(email, password) {
      const data = await loginUser(email, password)
      this.saveAuthData(data)
    },

    async register(name, email, password) {
      const data = await registerUser(name, email, password)
      this.saveAuthData(data)
    },

    logout() {
      this.token = null
      this.user = null

      localStorage.removeItem('bluestayToken')
      localStorage.removeItem('bluestayUser')
      sessionStorage.removeItem('bluestayLoggedIn')
    }
  }
})
