import axios from 'axios'

export const api = axios.create({ baseURL: '/api' })

export function errorMessage(error) {
  const message = error.response?.data
  return typeof message === 'string' ? message : 'Не удалось выполнить запрос. Проверьте, запущен ли API.'
}
