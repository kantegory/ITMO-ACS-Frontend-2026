import client from './client'

export async function getRestaurants(params = {}) {
  const { data } = await client.get('/restaurants', { params })
  return data
}

export async function getRestaurant(id) {
  const { data } = await client.get(`/restaurants/${encodeURIComponent(id)}`)
  return data
}
