import instance from './instance.js'

export const notesApi = {
  getAll() {
    return instance.get('/notes')
  },

  createNote(note) {
    return instance.post('/notes', note)
  },
}
