import { computed, ref } from 'vue'
import * as api from '../api'

const token = ref(localStorage.getItem('carpetshop_token'))
const signedIn = computed(() => Boolean(token.value))

export function useAuth() {
  async function authenticate(data, registering) {
    const session = await (registering ? api.register(data) : api.login(data))
    localStorage.setItem('carpetshop_token', session.token)
    token.value = session.token
  }

  function clearSession() {
    localStorage.removeItem('carpetshop_token')
    token.value = null
  }

  async function signOut() {
    try {
      await api.logout()
    } catch (error) {
      console.warn(error.message)
    } finally {
      clearSession()
    }
  }

  return { signedIn, authenticate, signOut, clearSession }
}
