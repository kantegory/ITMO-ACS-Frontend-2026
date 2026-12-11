<template>
  <BaseLayout>
    <h1 class="h2 mb-4">Заметки</h1>

    <form class="mb-4" @submit.prevent="addNote">
      <fieldset :disabled="isSaving">
        <div class="mb-3">
          <label for="note-name" class="form-label">Название</label>
          <input id="note-name" v-model.trim="form.name" class="form-control" type="text" required>
        </div>

        <div class="mb-3">
          <label for="note-text" class="form-label">Текст заметки</label>
          <textarea id="note-text" v-model.trim="form.text" class="form-control" rows="4"></textarea>
        </div>

        <button type="submit" class="btn btn-primary" :disabled="isLoading">
          {{ isSaving ? 'Сохранение…' : 'Добавить' }}
        </button>
      </fieldset>
      <p v-if="saveFailed" class="text-danger mt-2 mb-0" role="alert">
        Не удалось сохранить заметку. Попробуйте ещё раз.
      </p>
    </form>

    <p v-if="loadFailed" class="text-danger" role="alert">Не удалось загрузить заметки.</p>
    <p v-else-if="isLoading && !notes.length" class="text-body-secondary" role="status">
      Загружаем заметки…
    </p>
    <p v-else-if="!notes.length" class="text-body-secondary">Заметок пока нет.</p>

    <ul
      v-if="notes.length"
      class="list-unstyled row row-cols-1 row-cols-md-2 g-3 mb-0"
      aria-label="Список заметок"
    >
      <li v-for="note in notes" :key="note.id" class="col">
        <NoteCard :name="note.name" :text="note.text" />
      </li>
    </ul>
  </BaseLayout>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import BaseLayout from '../layouts/BaseLayout.vue'
import NoteCard from '../components/NoteCard.vue'
import { useNotesStore } from '../stores/notes.js'

export default {
  components: { BaseLayout, NoteCard },

  data() {
    return {
      form: { name: '', text: '' },
      isLoading: true,
      isSaving: false,
      loadFailed: false,
      saveFailed: false,
    }
  },

  computed: {
    ...mapState(useNotesStore, ['notes']),
  },

  mounted() {
    this.refreshNotes()
  },

  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),

    async refreshNotes() {
      this.isLoading = true
      try {
        await this.loadNotes()
        this.loadFailed = false
      } catch {
        this.loadFailed = true
      } finally {
        this.isLoading = false
      }
    },

    async addNote() {
      const { name, text } = this.form
      if (!name || this.isLoading || this.isSaving) return

      this.isSaving = true
      this.saveFailed = false
      try {
        await this.createNote({ name, text, userId: 1 })
        this.form = { name: '', text: '' }
        await this.refreshNotes()
      } catch {
        this.saveFailed = true
      } finally {
        this.isSaving = false
      }
    },
  },
}
</script>
