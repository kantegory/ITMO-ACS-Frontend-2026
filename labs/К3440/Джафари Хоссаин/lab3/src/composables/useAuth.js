import { ref } from 'vue'
import { api } from '../api.js'

const token = ref(sessionStorage.getItem('fitness-lab3-token'))
const userId = ref(sessionStorage.getItem('fitness-lab3-user'))

export function useAuth() {
  async function signIn(mode, fields) {
    const { data } = await api.post('/' + mode, fields)
    token.value = data.accessToken
    userId.value = data.user.id
    sessionStorage.setItem('fitness-lab3-token', token.value)
    sessionStorage.setItem('fitness-lab3-user', userId.value)
  }

  function signOut() {
    token.value = null
    userId.value = null
    sessionStorage.removeItem('fitness-lab3-token')
    sessionStorage.removeItem('fitness-lab3-user')
  }

  function credentials() {
    return { headers: { Authorization: 'Bearer ' + token.value } }
  }

  async function loadProfile() {
    const { data } = await api.get('/users/' + userId.value, credentials())
    return data
  }

  async function saveProgress(completed) {
    await api.patch('/users/' + userId.value, { completed }, credentials())
  }

  return { token, signIn, signOut, loadProfile, saveProgress }
}
