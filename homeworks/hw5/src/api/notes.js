import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:3000' })

export async function getNotes() {
  const response = await api.get('/notes')
  return response.data
}

export async function addNote(note) {
  const response = await api.post('/notes', note)
  return response.data
}
