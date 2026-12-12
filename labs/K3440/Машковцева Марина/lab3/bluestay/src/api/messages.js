import api from './instance'

export async function sendMessage(message) {
  const { data } = await api.post('/600/messages', message)
  return data
}

export async function getMessages(userId) {
  const { data } = await api.get('/600/messages', {
    params: { userId }
  })

  return data
}
