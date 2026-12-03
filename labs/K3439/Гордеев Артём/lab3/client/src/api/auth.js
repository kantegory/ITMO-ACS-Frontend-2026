class AuthApi {
  constructor(instance) {
    this.API = instance
  }

  login = async (credentials) => {
    return this.API.post('/login', credentials)
  }

  register = async (payload) => {
    return this.API.post('/register', payload)
  }
}

export default AuthApi
