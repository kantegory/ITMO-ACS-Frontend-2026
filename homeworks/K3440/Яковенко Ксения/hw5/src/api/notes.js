class NotesApi {
  constructor(instance) {
    this.API = instance
  }

  getAll() {
    return this.API.get('/notes')
  }

  createNote(data) {
    return this.API.post('/notes', data)
  }
}

export default NotesApi
