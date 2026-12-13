import instance from './instance'

export const jobhubApi = {
  getVacancies: () => instance.get('/vacancies'),
  getVacancy: (id) => instance.get(`/vacancies/${id}`),
  getCompanies: () => instance.get('/companies'),
  getCompany: (id) => instance.get(`/companies/${id}`),
  getApplications: () => instance.get('/applications'),
  getFavorites: () => instance.get('/favorites'),
  createVacancy: (data) => instance.post('/vacancies', data),
  updateVacancy: (id, data) => instance.put(`/vacancies/${id}`, data),
  deleteVacancy: (id) => instance.delete(`/vacancies/${id}`),
  login: (data) => instance.post('/login', data),
  register: (data) => instance.post('/register', data),
  getMe: () => instance.get('/me'),
  updateMe: (data) => instance.patch('/me', data),
  apply: (data) => instance.post('/applications', data),
  addFavorite: (data) => instance.post('/favorites', data),
  removeFavorite: (id) => instance.delete(`/favorites/${id}`)
}
