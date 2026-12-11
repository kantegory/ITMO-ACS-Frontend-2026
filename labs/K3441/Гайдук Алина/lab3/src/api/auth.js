import api from './instance.js'

export async function requestToken(endpoint, credentials, signal) {
  const { data } = await api.post(endpoint, credentials, { signal })
  if (typeof data?.accessToken !== 'string' || !data.accessToken) {
    throw new Error('В ответе сервера отсутствует токен.')
  }
  return data.accessToken
}

export async function getMe(token) {
  const { data } = await api.get('/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!Number.isInteger(data?.id) || typeof data.name !== 'string') {
    throw new Error('Сервер вернул неверный формат данных пользователя.')
  }
  return data
}
