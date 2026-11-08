import { createPinia } from 'pinia'
import { markRaw } from 'vue'
import { persist } from 'pinia-persists'
import { notesApi } from '../api'

export function createNotesPinia({ api = notesApi, storage = window.localStorage } = {}) {
  const pinia = createPinia()
  pinia.use(persist({ prefix: 'lozhka_hw5', storage }))
  pinia.use(() => ({ $api: markRaw(api) }))
  return pinia
}
