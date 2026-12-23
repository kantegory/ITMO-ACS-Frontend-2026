class RestaurantsApi {
  constructor(instance) {
    this.API = instance
  }

  getAll = async (params) => {
    return this.API({
      url: '/restaurants',
      params
    })
  }

  getById = async (id) => {
    return this.API({
      url: `/restaurants/${id}?_embed=menu&_embed=reviews&_embed=tables`
    })
  }
}

export default RestaurantsApi
