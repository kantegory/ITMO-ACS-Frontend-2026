import { defineStore } from 'pinia'

export default defineStore('notes', {
  state: () => ({ notes: [] }),
  actions: {
    async loadNotes() {
      const response = await this.$api.getAll()
      if (!Array.isArray(response.data)) throw new Error('API must return a notes array')
      this.notes = response.data
      return response
    },
    async createNote(data) {
      // POST returns one note, not a list. Reload the list separately after creating.
      return this.$api.createNote({ ...data })
    },
  },
})
