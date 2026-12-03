import instance from '@/api/instance'
import AuthApi from '@/api/auth'
import RecipesApi from '@/api/recipes'

const authApi = new AuthApi(instance)
const recipesApi = new RecipesApi(instance)

export { authApi, recipesApi }
