import { defineStore } from 'pinia'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://127.0.0.1:3005', timeout: 10000 })

export default defineStore('notes', {
  state: () => ({ notes: [] }),
  actions: {
    async loadNotes() {
      const response = await api.get('/notes')
      this.notes = response.data
    },
    async createNote(note) {
      const response = await api.post('/notes', { ...note, userId: 1 })
      this.notes.push(response.data)
    }
  }
})
