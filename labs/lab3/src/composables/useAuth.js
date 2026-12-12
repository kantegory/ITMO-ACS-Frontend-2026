import { computed, ref } from 'vue'
import { login, register } from '../services/api'

const user = ref(JSON.parse(localStorage.getItem('careerly-user') || 'null'))
const token = ref(localStorage.getItem('careerly-token'))

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  async function signIn(credentials) {
    const result = await login(credentials)
    token.value = result.accessToken
    user.value = result.user
    localStorage.setItem('careerly-token', result.accessToken)
    localStorage.setItem('careerly-user', JSON.stringify(result.user))
    return result.user
  }
  async function signUp(details) {
    const result = await register(details)
    token.value = result.accessToken
    user.value = result.user
    localStorage.setItem('careerly-token', result.accessToken)
    localStorage.setItem('careerly-user', JSON.stringify(result.user))
    return result.user
  }
  function signOut() {
    user.value = null
    token.value = null
    localStorage.removeItem('careerly-token')
    localStorage.removeItem('careerly-user')
  }
  return { user, isAuthenticated, signIn, signUp, signOut }
}
