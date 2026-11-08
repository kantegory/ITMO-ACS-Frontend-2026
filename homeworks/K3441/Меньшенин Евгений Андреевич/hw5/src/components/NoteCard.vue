<template>
  <article class="card note-card h-100">
    <div class="card-body">
      <span class="note-eyebrow">КУЛИНАРНАЯ ЗАМЕТКА</span>
      <h3 class="card-title">{{ name }}</h3>
      <p class="card-text">{{ text }}</p>
      <span class="note-signature" aria-hidden="true">Из моего блокнота</span>
    </div>
  </article>
</template>

<script>
export default {
  name: 'NoteCard',
  props: {
    name: { type: String, required: true },
    text: { type: String, default: '' },
  },
}
</script>
