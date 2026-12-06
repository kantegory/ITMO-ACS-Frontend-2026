<template>
  <main class="container py-4">
    <h1 class="mb-4">Заметки</h1>
    <form class="card mb-4" @submit.prevent="createCard">
      <fieldset class="card-body" :disabled="loading || saving">
        <legend class="h4">Новая заметка</legend>
        <label for="note-name" class="form-label">Название</label>
        <input id="note-name" v-model.trim="form.name" class="form-control mb-3" required>
        <label for="note-text" class="form-label">Текст</label>
        <textarea id="note-text" v-model.trim="form.text" class="form-control mb-3" rows="3"></textarea>
        <button class="btn btn-primary" type="submit" :disabled="!form.name">
          {{ saving ? 'Сохранение...' : 'Добавить заметку' }}
        </button>
      </fieldset>
    </form>
    <p v-if="saveError" class="alert alert-danger" role="alert">Не удалось сохранить заметку. Проверьте запуск API и повторите отправку.</p>
    <p v-if="saved" class="alert alert-success" role="status">Заметка добавлена.</p>

    <section aria-labelledby="notes-title" :aria-busy="loading">
      <h2 id="notes-title" class="h4 mb-3">Все заметки</h2>
      <p v-if="loading" role="status">Загружаю заметки...</p>
      <div v-else-if="loadError" class="alert alert-danger" role="alert">
        <p>Не удалось обновить список. Проверьте запуск API и повторите загрузку.</p>
        <p v-if="notes.length">Показаны последние загруженные заметки.</p>
        <button class="btn btn-outline-danger" :disabled="saving" @click="refreshNotes">Повторить загрузку</button>
      </div>
      <p v-else-if="!notes.length">Заметок пока нет. Добавьте первую.</p>
      <div class="row row-cols-1 row-cols-md-2 g-3">
        <div v-for="note in notes" :key="note.id" class="col">
          <note-card :name="note.name" :text="note.text" />
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import useNotesStore from '../stores/notes'
import NoteCard from '../components/NoteCard.vue'

export default {
  components: { NoteCard },
  data() {
    return {
      form: { name: '', text: '' },
      loading: false,
      saving: false,
      loadError: false,
      saveError: false,
      saved: false
    }
  },
  computed: {
    ...mapState(useNotesStore, ['notes'])
  },
  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),
    async refreshNotes() {
      this.loading = true
      this.loadError = false
      try {
        await this.loadNotes()
      } catch {
        this.loadError = true
      } finally {
        this.loading = false
      }
    },
    async createCard() {
      if (this.loading || this.saving || !this.form.name) return
      this.saving = true
      this.saveError = false
      this.saved = false
      try {
        await this.createNote(this.form)
        this.form = { name: '', text: '' }
        this.saved = true
      } catch {
        this.saveError = true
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
