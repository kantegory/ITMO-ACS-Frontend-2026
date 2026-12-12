import api from './instance'

export async function getProperties() {
  const { data } = await api.get('/properties')
  return data
}

export async function getPropertyById(id) {
  const { data } = await api.get(`/properties/${id}`)
  return data
}
