import axios from 'axios'

import router from '@/router'
import useAuthStore from '@/stores/auth'

const apiURL = 'http://localhost:3000'

const instance = axios.create({
  baseURL: apiURL
})

instance.interceptors.request.use((config) => {
  const authStore = useAuthStore()

  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`
  }

  return config
})

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore().logout()
      router.push({ name: 'login' })
    }

    return Promise.reject(error)
  }
)

export default instance
