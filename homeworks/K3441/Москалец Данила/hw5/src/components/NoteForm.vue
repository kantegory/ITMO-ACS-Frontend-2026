<script setup>
const title = defineModel("title", { type: String, required: true });
const text = defineModel("text", { type: String, required: true });

defineProps({ disabled: Boolean });
defineEmits(["save"]);
</script>

<template>
    <form aria-labelledby="form-title" @submit.prevent="$emit('save')">
        <h2 class="h5 mb-3" id="form-title">Новая заметка</h2>
        <div class="mb-3">
            <label for="note-title" class="form-label">Название</label>
            <input id="note-title" v-model="title" class="form-control" maxlength="80" :disabled="disabled" required>
        </div>
        <div class="mb-3">
            <label for="note-text" class="form-label">Текст</label>
            <textarea id="note-text" v-model="text" class="form-control" rows="3" maxlength="400" :disabled="disabled" required></textarea>
        </div>
        <button class="btn btn-primary" type="submit" :disabled="disabled">Добавить заметку</button>
    </form>
</template>
