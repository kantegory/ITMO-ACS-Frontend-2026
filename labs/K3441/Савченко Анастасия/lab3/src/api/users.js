class UsersApi {
  constructor(instance) {
    this.API = instance
  }

  getById = async (id) => {
    return this.API({
      url: `/600/users/${id}`
    })
  }

  update = async (id, data) => {
    return this.API({
      method: 'PATCH',
      url: `/600/users/${id}`,
      data
    })
  }
}

export default UsersApi
