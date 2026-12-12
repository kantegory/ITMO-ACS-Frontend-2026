<script setup>
import { ref, useTemplateRef } from 'vue';

const emit = defineEmits(['add']);
const name = ref('');
const note = ref('');
const nameField = useTemplateRef('nameField');

function addVisit() {
  const title = name.value.trim();
  if (!title) return;
  emit('add', { name: title, note: note.value.trim() });
  name.value = '';
  note.value = '';
  nameField.value.focus();
}
</script>

<template>
  <section class="visit-form panel" aria-labelledby="form-title">
    <h2 id="form-title">Добавить ресторан</h2>
    <form @submit.prevent="addVisit">
      <label for="visit-name">Название</label>
      <input id="visit-name" ref="nameField" v-model="name" required maxlength="80"
             placeholder="Например, Остерия 19" @input="$event.target.setCustomValidity('')"
             @change="$event.target.setCustomValidity(name.trim() ? '' : 'Введите название ресторана.')">
      <label for="visit-note">Заметка <span>(по желанию)</span></label>
      <textarea id="visit-note" v-model="note" rows="3" maxlength="240" placeholder="Что хотите попробовать?"></textarea>
      <button class="primary" type="submit">Добавить в список</button>
    </form>
  </section>
</template>
