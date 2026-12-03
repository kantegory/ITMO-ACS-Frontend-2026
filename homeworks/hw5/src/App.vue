<script setup>
import { onMounted, ref } from 'vue'
import NoteCard from './components/NoteCard.vue'
import { addNote, getNotes } from './api/notes.js'

const name = ref('')
const text = ref('')
const notes = ref([])
const error = ref('')
const loading = ref(true)
const saving = ref(false)

async function loadNotes() {
  try {
    notes.value = await getNotes()
    error.value = ''
  } catch {
    error.value = 'Не удалось загрузить заметки. Проверьте, запущен ли API на порту 3000.'
  } finally {
    loading.value = false
  }
}

async function createNote() {
  if (!name.value || !text.value || saving.value) return

  saving.value = true
  try {
    await addNote({ name: name.value, text: text.value })
    name.value = ''
    text.value = ''
    await loadNotes()
  } catch {
    error.value = 'Не удалось сохранить заметку. Проверьте, запущен ли API на порту 3000.'
  } finally {
    saving.value = false
  }
}

onMounted(loadNotes)
</script>

<template>
  <main class="container py-4" style="max-width: 800px">
    <h1 class="mb-4">Заметки</h1>

    <form class="mb-5" @submit.prevent="createNote">
      <div class="mb-3">
        <label for="note-name" class="form-label">Название заметки</label>
        <input id="note-name" v-model.trim="name" class="form-control" type="text" required>
      </div>
      <div class="mb-3">
        <label for="note-text" class="form-label">Текст заметки</label>
        <textarea id="note-text" v-model.trim="text" class="form-control" rows="4" required></textarea>
      </div>
      <button class="btn btn-primary" type="submit" :disabled="saving">
        {{ saving ? 'Сохранение...' : 'Добавить' }}
      </button>
    </form>

    <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
    <p v-if="loading">Загрузка заметок...</p>
    <template v-else>
      <h2 class="h4 mb-3">Список заметок</h2>
      <p v-if="notes.length === 0">Заметок пока нет.</p>
      <div v-else class="row row-cols-1 row-cols-md-2 g-3">
        <div v-for="note in notes" :key="note.id" class="col">
          <NoteCard :name="note.name" :text="note.text" />
        </div>
      </div>
    </template>
  </main>
</template>
