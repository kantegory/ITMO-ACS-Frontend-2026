import api from './instance.js'
import { requestAsUser } from '../composables/useAuth.js'

export async function getRecipeComments(recipeId, signal) {
  const { data } = await api.get('/comments', { params: { recipeId }, signal })
  if (!Array.isArray(data)) {
    throw new Error('Сервер вернул неверный формат списка комментариев.')
  }
  return data
}

export function postRecipeComment(recipeId, text, signal) {
  return requestAsUser({ url: '/comments', method: 'post', data: { recipeId, text }, signal })
}
