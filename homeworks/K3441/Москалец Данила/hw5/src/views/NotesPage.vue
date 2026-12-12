<script setup>
import { onMounted, ref } from "vue";
import NoteForm from "../components/NoteForm.vue";
import NoteCard from "../components/NoteCard.vue";
import { useNotesStore } from "../stores/notes.js";

const store = useNotesStore();
const title = ref("");
const text = ref("");
const loading = ref(true);
const saving = ref(false);
const loadError = ref("");
const saveError = ref("");

async function loadNotes() {
    loading.value = true;
    loadError.value = "";
    try {
        await store.loadNotes();
    } catch {
        loadError.value = "Не удалось загрузить заметки. Проверьте запуск API.";
    } finally {
        loading.value = false;
    }
}

async function saveNote() {
    if (saving.value) return;
    const note = { title: title.value.trim(), text: text.value.trim() };
    if (!note.title || !note.text) {
        saveError.value = "Заполните название и текст заметки.";
        return;
    }

    saving.value = true;
    saveError.value = "";
    try {
        await store.addNote(note);
        title.value = "";
        text.value = "";
    } catch {
        saveError.value = "Не удалось сохранить заметку. Попробуйте ещё раз.";
    } finally {
        saving.value = false;
    }
}

onMounted(loadNotes);
</script>

<template>
    <h1 class="h2 mb-4">Заметки по услугам</h1>
    <div class="row g-4">
        <div class="col-md-5">
            <NoteForm
                v-model:title="title"
                v-model:text="text"
                :disabled="loading || saving || Boolean(loadError)"
                @save="saveNote"
            />
            <p v-if="saveError" class="text-danger mt-2" role="alert">{{ saveError }}</p>
        </div>
        <section class="col-md-7" aria-labelledby="notes-title">
            <h2 class="h5 mb-3" id="notes-title">Мои заметки</h2>
            <p v-if="loading" role="status">Загружаем заметки…</p>
            <div v-else-if="loadError">
                <p class="text-danger" role="alert">{{ loadError }}</p>
                <button class="btn btn-outline-secondary" type="button" @click="loadNotes">Повторить</button>
            </div>
            <p v-else-if="!store.notes.length">Заметок пока нет.</p>
            <div v-else class="row row-cols-1 row-cols-lg-2 g-3">
                <div v-for="note in store.notes" :key="note.id" class="col">
                    <NoteCard :title="note.title" :text="note.text" />
                </div>
            </div>
        </section>
    </div>
</template>
