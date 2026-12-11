import api from './instance.js'
import { getRecipes } from './recipes.js'
import { getFollows, getSavedRecipes } from './relations.js'

export async function getProfile(userId, signal) {
  const [recipes, posts, saved, follows] = await Promise.all([
    getRecipes(signal),
    api.get('/posts', { params: { userId }, signal }),
    getSavedRecipes(signal),
    getFollows(signal),
  ])

  const recipesById = new Map(recipes.map(recipe => [recipe.id, recipe]))
  return {
    savedRecipes: saved.map(({ recipeId }) => recipesById.get(recipeId)).filter(Boolean),
    publishedRecipes: recipes.filter(recipe => recipe.userId === userId),
    posts: posts.data,
    follows: follows.filter(follow => follow.author),
  }
}
