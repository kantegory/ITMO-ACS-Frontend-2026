import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { jobhubApi } from '@/api/jobhub'

let savedUser = null
try { savedUser = JSON.parse(localStorage.getItem('jobhub-vue-user') || 'null') } catch { localStorage.removeItem('jobhub-vue-user') }
const user = ref(savedUser)
const token = ref(localStorage.getItem('jobhub-vue-token'))

export function useAuth() {
  const router = useRouter()
  const isAuthenticated = computed(() => Boolean(token.value && user.value))

  async function login(email, password) {
    const response = await jobhubApi.login({ email, password })
    token.value = response.data.token
    user.value = response.data.user
    localStorage.setItem('jobhub-vue-token', token.value)
    localStorage.setItem('jobhub-vue-user', JSON.stringify(user.value))
    await router.push(user.value.role === 'employer' ? '/employer' : '/account')
  }

  async function register(data) {
    const response = await jobhubApi.register(data)
    token.value = response.data.token
    user.value = response.data.user
    localStorage.setItem('jobhub-vue-token', token.value)
    localStorage.setItem('jobhub-vue-user', JSON.stringify(user.value))
    await router.push(user.value.role === 'employer' ? '/employer' : '/account')
  }

  async function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('jobhub-vue-token')
    localStorage.removeItem('jobhub-vue-user')
    await router.push('/login')
  }

  async function refreshUser() {
    try {
      const response = await jobhubApi.getMe()
      user.value = response.data
      localStorage.setItem('jobhub-vue-user', JSON.stringify(user.value))
      return user.value
    } catch (error) {
      if (error.response?.status === 401) {
        token.value = null
        user.value = null
        localStorage.removeItem('jobhub-vue-token')
        localStorage.removeItem('jobhub-vue-user')
        await router.push('/login')
      }
      throw error
    }
  }

  return { user, isAuthenticated, login, register, logout, refreshUser }
}
