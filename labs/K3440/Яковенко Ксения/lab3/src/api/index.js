import axios from 'axios'
import { ref } from 'vue'

let saved = null
try {
  saved = JSON.parse(sessionStorage.getItem('prigotovili-vue-session'))
} catch {
  /* Повреждённую сессию пропускаем. */
}
export const session = ref(saved)
export function setSession(value) {
  // Ответ GET /users/:id может содержать хеш; в сессии он не нужен.
  if (value?.user) {
    const { password, ...publicUser } = value.user
    value = { ...value, user: publicUser }
  }
  session.value = value
  if (value)
    sessionStorage.setItem('prigotovili-vue-session', JSON.stringify(value))
  else sessionStorage.removeItem('prigotovili-vue-session')
}
export const api = axios.create({ baseURL: '/api', timeout: 15000 })
api.interceptors.request.use((config) => {
  if (session.value?.accessToken)
    config.headers.Authorization = `Bearer ${session.value.accessToken}`
  return config
})
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401) setSession(null)
    const messages = {
      400: 'Проверьте данные. Возможно, эта почта уже зарегистрирована.',
      401: 'Войдите снова или проверьте почту и пароль.',
      403: 'Недостаточно прав для этого действия.',
      404: 'Запись не найдена.',
    }
    const result = new Error(
      messages[status] ||
        'Не удалось связаться с сервером. Проверьте запуск API и повторите попытку.',
    )
    result.status = status
    return Promise.reject(result)
  },
)
