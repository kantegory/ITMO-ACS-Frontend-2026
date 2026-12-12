<template>
  <base-layout>
    <h1 class="mb-4">Мои заметки</h1>

    <form class="mb-5" @submit.prevent="createCard">
      <div class="mb-3">
        <label for="note-name" class="form-label">
          Название
        </label>

        <input
          id="note-name"
          v-model.trim="form.name"
          type="text"
          class="form-control"
          placeholder="Название заметки"
          required
        />
      </div>

      <div class="mb-3">
        <label for="note-text" class="form-label">
          Текст заметки
        </label>

        <textarea
          id="note-text"
          v-model.trim="form.text"
          class="form-control"
          rows="4"
          placeholder="Введите текст"
          required
        ></textarea>
      </div>

      <button
        type="submit"
        class="btn btn-primary"
        :disabled="saving"
      >
        {{ saving ? 'Сохранение...' : 'Добавить заметку' }}
      </button>
    </form>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <h2 class="h4 mb-3">Все заметки</h2>

    <p v-if="loading">Загрузка заметок...</p>

    <p v-else-if="!notes.length" class="text-secondary">
      Пока нет заметок.
    </p>

    <div v-else class="row row-cols-1 row-cols-md-2 g-3">
      <div v-for="note in notes" :key="note.id" class="col">
        <note-card
          :name="note.name"
          :text="note.text"
        />
      </div>
    </div>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'

import BaseLayout from '@/layouts/BaseLayout.vue'
import NoteCard from '@/components/NoteCard.vue'
import useNotesStore from '@/stores/notes'

export default {
  name: 'NotesPage',

  components: {
    BaseLayout,
    NoteCard
  },

  data() {
    return {
      form: {
        name: '',
        text: '',
        userId: 1
      },
      loading: true,
      saving: false,
      error: ''
    }
  },

  computed: {
    ...mapState(useNotesStore, ['notes'])
  },

  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),

    async createCard() {
      if (!this.form.name || !this.form.text || this.saving) {
        return
      }

      this.saving = true
      this.error = ''

      try {
        await this.createNote({ ...this.form })

        this.form.name = ''
        this.form.text = ''
      } catch {
        this.error = 'Не удалось сохранить заметку.'
      } finally {
        this.saving = false
      }
    }
  },

  async mounted() {
    try {
      await this.loadNotes()
    } catch {
      this.error = 'Не удалось загрузить заметки.'
    } finally {
      this.loading = false
    }
  }
}
</script>
