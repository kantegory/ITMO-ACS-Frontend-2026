<template>
  <BaseLayout>
    <header class="mb-4">
      <h1>Заметки</h1>
    </header>

    <form ref="noteForm" class="card card-body shadow-sm mb-4" @submit.prevent="createCard">
      <div class="row g-3">
        <div class="col-md-5">
          <label for="noteName" class="form-label">Заголовок</label>
          <input id="noteName" v-model.trim="form.name" class="form-control" />
        </div>
        <div class="col-md-5">
          <label for="noteText" class="form-label">Текст заметки</label>
          <input id="noteText" v-model.trim="form.text" class="form-control" />
        </div>
        <div class="col-md-2 d-flex align-items-end">
          <button type="submit" class="btn btn-primary w-100" :disabled="loading">
            {{ loading ? 'Сохранение…' : 'Добавить' }}
          </button>
        </div>
      </div>
      <div v-if="error" class="alert alert-danger mt-3 mb-0" role="alert">{{ error }}</div>
    </form>

    <div v-if="loadingNotes" class="alert alert-info" role="status">Загрузка заметок…</div>
    <div v-else-if="error && notes.length === 0" class="alert alert-warning">Запустите JSON Server и обновите страницу</div>
    <div v-else-if="notes.length === 0" class="alert alert-secondary">Заметок пока нет</div>
    <div v-else class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      <div v-for="note in notes" :key="note.id" class="col">
        <NoteCard :name="note.name" :text="note.text" />
      </div>
    </div>
  </BaseLayout>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import BaseLayout from '@/layouts/BaseLayout.vue'
import NoteCard from '@/components/NoteCard.vue'
import useNotesStore from '@/stores/notes'

export default {
  name: 'NotesPage',
  components: { BaseLayout, NoteCard },
  data() {
    return {
      loading: false,
      loadingNotes: false,
      error: '',
      form: { name: '', text: '', userId: 1 }
    }
  },
  computed: { ...mapState(useNotesStore, ['notes']) },
  async mounted() {
    this.loadingNotes = true
    this.error = ''
    try {
      await this.loadNotes()
    } catch (error) {
      this.error = 'Не удалось загрузить заметки. Проверьте, что JSON Server запущен.'
    } finally {
      this.loadingNotes = false
    }
  },
  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),
    async createCard() {
      this.loading = true
      this.error = ''
      try {
        await this.createNote({ ...this.form })
        this.$refs.noteForm.reset()
        this.form = { name: '', text: '', userId: 1 }
      } catch (error) {
        this.error = 'Не удалось создать заметку. Проверьте API.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
