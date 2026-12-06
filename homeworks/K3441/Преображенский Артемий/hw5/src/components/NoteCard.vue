<template>
  <article class="card">
    <div class="card-body">
      <h3 class="card-title h5">{{ name }}</h3>
      <p class="card-text">{{ text }}</p>
    </div>
  </article>
</template>

<script>
export default {
  name: 'NoteCard',
  props: {
    name: { type: String, required: true },
    text: { type: String, default: '' }
  }
}
</script>
