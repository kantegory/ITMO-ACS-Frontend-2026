import axios from 'axios'
import { getSession, clearSession } from '../composables/useAuth'

const client = axios.create({ baseURL: '/api' })

client.interceptors.request.use(config => {
  const session = getSession()
  if (session) config.headers.Authorization = `Bearer ${session.accessToken}`
  return config
})

client.interceptors.response.use(
  response => response,
  error => {
    if (!error.response) return Promise.reject(new Error('Не удалось подключиться к серверу. Проверьте npm run server.'))
    const status = error.response.status
    const path = error.config?.url || ''
    if (status === 401 && !['/login', '/register'].includes(path)) {
      clearSession()
      return Promise.reject(new Error('Сессия истекла. Войдите снова.'))
    }
    if ([400, 401].includes(status) && path === '/login') return Promise.reject(new Error('Неверная почта или пароль.'))
    if (status === 400 && path === '/register') return Promise.reject(new Error('Этот адрес уже зарегистрирован или данные введены неверно.'))
    if (status === 403) return Promise.reject(new Error('Нет доступа к этой записи.'))
    if (status === 404) return Promise.reject(new Error('Запись не найдена.'))
    return Promise.reject(new Error(error.response.data?.message || `Ошибка сервера (${status}).`))
  }
)

export default client
