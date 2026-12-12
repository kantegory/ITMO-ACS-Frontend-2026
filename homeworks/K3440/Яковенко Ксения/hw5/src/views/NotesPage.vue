<template>
  <base-layout>
    <h1>Notes app</h1>
    <form class="note-form my-4" @submit.prevent="createCard">
      <div class="mb-3">
        <label for="note-name" class="form-label">Название</label>
        <input id="note-name" v-model="form.name" class="form-control" required maxlength="80">
      </div>
      <div class="mb-3">
        <label for="note-text" class="form-label">Текст заметки</label>
        <textarea id="note-text" v-model="form.text" class="form-control" rows="3" required maxlength="2000"></textarea>
      </div>
      <button class="btn btn-primary" type="submit" :disabled="saving || loading">
        {{ saving ? 'Сохранение…' : 'Добавить заметку' }}
      </button>
    </form>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
      <button class="btn btn-sm btn-outline-danger ms-2" type="button" :disabled="loading || saving" @click="refreshNotes">Повторить загрузку</button>
    </div>
    <p v-if="loading" role="status">Загрузка заметок…</p>
    <p v-if="message" class="text-success" role="status">{{ message }}</p>
    <h2 class="h4">Мои заметки</h2>
    <p v-if="!loading && !error && notes.length === 0">Заметок пока нет.</p>
    <div id="notes" class="row row-cols-1 row-cols-md-2 g-3 mt-1">
      <div v-for="note in notes" :key="note.id" class="col">
        <note-card :name="note.name" :text="note.text" />
      </div>
    </div>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import useNotesStore from '@/stores/notes'
import BaseLayout from '@/layouts/BaseLayout.vue'
import NoteCard from '@/components/NoteCard.vue'

export default {
  name: 'NotesPage',
  components: { BaseLayout, NoteCard },
  data() {
    return {
      form: { name: '', text: '', userId: 1 },
      loading: false,
      saving: false,
      error: '',
      message: ''
    }
  },
  computed: { ...mapState(useNotesStore, ['notes']) },
  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),
    async refreshNotes() {
      this.loading = true
      this.error = ''
      try {
        await this.loadNotes()
      } catch {
        this.error = 'Не удалось загрузить заметки. Проверьте запуск API.'
      } finally {
        this.loading = false
      }
    },
    async createCard() {
      if (this.saving) return
      const data = { ...this.form, name: this.form.name.trim(), text: this.form.text.trim() }
      if (!data.name || !data.text) {
        this.error = 'Заполните название и текст заметки.'
        return
      }
      this.saving = true
      this.error = ''
      this.message = ''
      try {
        await this.createNote(data)
        // Сбрасываем значения v-model только после успешного ответа сервера.
        this.form = { name: '', text: '', userId: 1 }
        this.message = 'Заметка добавлена.'
      } catch {
        this.error = 'Не удалось сохранить заметку. Текст оставлен в форме.'
      } finally {
        this.saving = false
      }
    }
  },
  mounted() {
    this.refreshNotes()
  }
}
</script>
