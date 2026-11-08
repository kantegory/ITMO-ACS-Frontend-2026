<template>
  <base-layout>
    <section class="page-intro" aria-labelledby="page-title">
      <span class="section-eyebrow">ВАША ЛИЧНАЯ КОЛЛЕКЦИЯ</span>
      <div class="intro-row">
        <div><h1 id="page-title">Кулинарный блокнот<span class="title-dot">.</span></h1><p>Чтобы удачные сочетания и маленькие хитрости всегда были под рукой.</p></div>
        <span class="collection-mark" aria-hidden="true">На память,<br><em>со вкусом</em></span>
      </div>
    </section>

    <div class="workspace">
      <aside class="editor-panel" aria-labelledby="new-note-title">
        <span class="section-eyebrow">ЗАПИШЕМ ИДЕЮ</span>
        <h2 id="new-note-title">Новая заметка</h2>
        <p class="editor-description">Наблюдение, секрет рецепта или план следующего ужина.</p>
        <form @submit.prevent="createCard" novalidate :aria-busy="saving">
          <div class="mb-4">
            <label for="note-name" class="form-label">Название <span class="required-hint">обязательно</span></label>
            <input id="note-name" v-model="form.name" type="text" class="form-control" placeholder="Например, идеальная паста" required maxlength="100" :disabled="saving" :aria-invalid="Boolean(validationError)" :aria-describedby="validationError ? 'validation-error' : undefined">
          </div>
          <div class="mb-3">
            <label for="note-text" class="form-label">Что стоит запомнить <span class="required-hint">обязательно</span></label>
            <textarea id="note-text" v-model="form.text" rows="6" class="form-control" placeholder="Начните с маленького кулинарного открытия…" required maxlength="2000" :disabled="saving" :aria-invalid="Boolean(validationError)" :aria-describedby="validationError ? 'validation-error' : 'note-help'"></textarea>
            <div id="note-help" class="field-help">До 2000 символов. Только ваши мысли.</div>
          </div>
          <p v-if="validationError" id="validation-error" data-testid="validation-error" class="form-message error-message" role="alert">{{ validationError }}</p>
          <p v-if="submitError" data-testid="submit-error" class="form-message error-message" role="alert">{{ submitError }}</p>
          <p v-if="submitSuccess" data-testid="submit-success" class="form-message success-message" role="status">{{ submitSuccess }}</p>
          <button type="submit" class="btn btn-primary save-button" :disabled="saving">{{ saving ? 'Сохраняем…' : 'Сохранить заметку' }}<span aria-hidden="true"> +</span></button>
        </form>
        <div class="editor-tip"><span aria-hidden="true">✳</span><p>Лучшие рецепты начинаются<br>с простой идеи.</p></div>
      </aside>

      <section class="collection" aria-labelledby="collection-title" :aria-busy="loading">
        <div class="collection-heading"><div><span class="section-eyebrow">НЕ ПОТЕРЯТЬ ВАЖНОЕ</span><h2 id="collection-title">Мои заметки <span class="note-count" aria-label="Количество заметок">{{ notes.length }}</span></h2></div><button class="btn refresh-button" :disabled="loading || saving" @click="reloadNotes" aria-label="Обновить список заметок"><span aria-hidden="true">↻</span> Обновить</button></div>
        <p v-if="loading" class="loading-message" role="status">Загружаем заметки…</p>
        <div v-if="loadError" data-testid="load-error" class="alert alert-warning" role="alert"><p>{{ loadError }}</p><button data-testid="retry-load" class="btn retry-button" :disabled="loading || saving" @click="reloadNotes">Попробовать снова</button></div>
        <div v-if="!loading && !loadError && notes.length === 0" data-testid="empty-state" class="empty-state"><span class="empty-mark" aria-hidden="true">+</span><h3>Пока нет заметок</h3><p>Сохраните первую идею в форме слева.<br>Здесь будет ваша коллекция вдохновения.</p></div>
        <div v-if="notes.length" id="notes" class="row row-cols-1 row-cols-lg-2 g-3 notes-grid">
          <div v-for="note in notes" :key="note.id" class="col"><note-card :name="note.name" :text="note.text" /></div>
        </div>
        <p v-if="!loading && !loadError && notes.length" class="collection-caption">Хорошие идеи заслуживают своего места.</p>
      </section>
    </div>
  </base-layout>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import BaseLayout from '../layouts/BaseLayout.vue'
import NoteCard from '../components/NoteCard.vue'
import useNotesStore from '../stores/notes'

export default {
  name: 'NotesPage',
  components: { BaseLayout, NoteCard },
  data() {
    return {
      form: { name: '', text: '', userId: 1 },
      loading: true,
      saving: false,
      loadError: '',
      submitError: '',
      submitSuccess: '',
      validationError: '',
    }
  },
  computed: { ...mapState(useNotesStore, ['notes']) },
  mounted() { this.reloadNotes() },
  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'createNote']),
    async reloadNotes() {
      this.loading = true
      this.loadError = ''
      try {
        await this.loadNotes()
      } catch {
        this.loadError = this.notes.length
          ? 'Не удалось загрузить заметки. Показаны сохранённые на этом устройстве данные. Проверьте подключение и повторите попытку.'
          : 'Не удалось загрузить заметки. Проверьте, что локальный API запущен, и повторите попытку.'
      } finally {
        this.loading = false
      }
    },
    async createCard() {
      if (this.saving) return
      this.submitError = ''
      this.submitSuccess = ''
      this.validationError = ''
      const data = { name: this.form.name.trim(), text: this.form.text.trim(), userId: 1 }
      if (!data.name || !data.text) {
        this.validationError = 'Заполните название и текст заметки.'
        return
      }
      this.saving = true
      try {
        await this.createNote(data)
        // Reset the reactive model, not only the native DOM form.
        this.form = { name: '', text: '', userId: 1 }
        this.submitSuccess = 'Заметка сохранена.'
        // A failed GET must not be described as a failed POST: that could cause duplicates.
        await this.reloadNotes()
      } catch {
        this.submitError = 'Не удалось сохранить заметку. Текст остался в форме — попробуйте ещё раз.'
      } finally {
        this.saving = false
      }
    },
  },
}
</script>
