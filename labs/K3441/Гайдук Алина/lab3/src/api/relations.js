import { requestAsUser } from '../composables/useAuth.js'
import api from './instance.js'

export function getSavedRecipes(signal, recipeId) {
  return requestAsUser({ url: '/saved', params: { recipeId }, signal })
}

export function getFollows(signal, authorId) {
  return requestAsUser({ url: '/follows', params: { authorId }, signal })
}

export async function getRecipeActions(recipeId, authorId, userId, signal) {
  const [likes, saved, follows] = await Promise.all([
    api.get('/likes', { params: { recipeId }, signal }),
    userId ? getSavedRecipes(signal, recipeId) : [],
    userId && authorId && userId !== authorId ? getFollows(signal, authorId) : [],
  ])
  return { likes: likes.data, saved, follows }
}

export function addRelation(resource, target, signal) {
  return requestAsUser({ url: `/${resource}`, method: 'post', data: target, signal })
}

export function removeRelation(resource, id, signal) {
  return requestAsUser({ url: `/${resource}/${id}`, method: 'delete', signal })
}
