import api from './instance.js'
import { requestAsUser } from '../composables/useAuth.js'

export async function getRecipes(signal) {
  const { data } = await api.get('/recipes', { signal })
  if (!Array.isArray(data)) {
    throw new Error('Сервер вернул неверный формат списка рецептов.')
  }
  return data
}

export async function getRecipe(id, signal) {
  if (!/^[1-9]\d*$/.test(id)) return null

  try {
    const { data } = await api.get(`/recipes/${id}`, { signal })
    if (typeof data?.title !== 'string' || !Array.isArray(data.ingredients) || !Array.isArray(data.steps)) {
      throw new Error('Сервер вернул неверный формат рецепта.')
    }
    return data
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

export function publishRecipe(recipe, signal) {
  return requestAsUser({ url: '/recipes', method: 'post', data: recipe, signal })
}
