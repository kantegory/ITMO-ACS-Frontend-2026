import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001',
  timeout: 10000
})

http.interceptors.request.use(config => {
  const token = localStorage.getItem('carpetshop_token')
  if (token && config.url.startsWith('/auth/') && !['/auth/login', '/auth/register'].includes(config.url)) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

http.interceptors.response.use(response => response.data, err => {
  const status = err.response?.status
  const message = err.response?.data?.message ||
    (status ? 'Ошибка сервера ' + status : 'Нет связи с API. Проверьте запуск npm start.')
  throw Object.assign(new Error(message), { status })
})

export const getCategories = () => http.get('/categories')
export const getCarpets = params => http.get('/carpets', { params: { ...params, _expand: 'category' } })
export const getCarpet = id => http.get('/carpets/' + encodeURIComponent(id), { params: { _expand: 'category' } })
export const login = data => http.post('/auth/login', data)
export const register = data => http.post('/auth/register', data)
export const logout = () => http.post('/auth/logout')
export const getProfile = () => http.get('/auth/me')
export const updateProfile = data => http.patch('/auth/me', data)
export const deleteProfile = () => http.delete('/auth/me')
