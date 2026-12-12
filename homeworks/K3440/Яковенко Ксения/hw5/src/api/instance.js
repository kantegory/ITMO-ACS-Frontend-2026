import axios from 'axios'

// Vite пересылает /api на локальный JSON Server.
const instance = axios.create({ baseURL: '/api', timeout: 10000 })
export default instance
