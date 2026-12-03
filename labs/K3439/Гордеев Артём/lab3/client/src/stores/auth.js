import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api'

function parseSavedUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('accessToken') || null)
  const user = ref(parseSavedUser())

  const isAuthenticated = computed(() => Boolean(token.value && user.value))

  function setSession(accessToken, userData) {
    token.value = accessToken
    user.value = userData
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  async function login(credentials) {
    const response = await authApi.login(credentials)
    setSession(response.data.accessToken, response.data.user)
    return response.data
  }

  async function register(payload) {
    const response = await authApi.register(payload)
    setSession(response.data.accessToken, response.data.user)
    return response.data
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout
  }
})
