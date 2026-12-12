import axios from 'axios'
import { saveSession, session } from './session.js'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:3024/api',
  timeout: 8000,
  headers: { Accept: 'application/json' },
})

export async function api(path, { method = 'GET', body, params, signal } = {}) {
  const token = path.startsWith('/auth/') ? null : session.value?.accessToken
  const headers = token ? { Authorization: 'Bearer ' + token } : undefined
  try {
    const response = await client.request({ url: path, method, data: body, params, signal, headers })
    return response.data
  } catch (cause) {
    if (axios.isCancel(cause)) throw cause
    const status = cause.response?.status
    if (status === 401 && token && session.value?.accessToken === token) saveSession(null)
    let message = cause.response?.data?.message || 'Не удалось выполнить запрос.'
    if (cause.code === 'ECONNABORTED') message = 'Сервер не ответил вовремя. Повторите попытку.'
    else if (!cause.response) message = 'Нет соединения с API. Проверьте запуск сервера.'
    throw Object.assign(new Error(message), { status })
  }
}
