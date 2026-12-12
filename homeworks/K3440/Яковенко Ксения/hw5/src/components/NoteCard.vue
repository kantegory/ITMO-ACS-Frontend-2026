<template>
  <article class="card h-100">
    <div class="card-body">
      <h2 class="card-title h5">{{ name }}</h2>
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
