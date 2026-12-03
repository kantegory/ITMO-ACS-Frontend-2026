class RecipesApi {
  constructor(instance) {
    this.API = instance
  }

  getAll = async () => {
    return this.API.get('/recipes')
  }

  getById = async (id) => {
    return this.API.get(`/recipes/${id}`)
  }

  create = async (data) => {
    return this.API.post('/recipes', data)
  }

  remove = async (id) => {
    return this.API.delete(`/recipes/${id}`)
  }
}

export default RecipesApi
