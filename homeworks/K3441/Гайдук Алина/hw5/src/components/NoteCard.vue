<template>
  <article class="card h-100">
    <div class="card-body">
      <h2 class="h5 card-title">{{ name }}</h2>
      <p v-if="text" class="card-text">{{ text }}</p>
    </div>
  </article>
</template>

<script>
export default {
  props: {
    name: { type: String, required: true },
    text: { type: String, default: '' },
  },
}
</script>

<style scoped>
.card {
  overflow-wrap: anywhere;
}

.card-text {
  white-space: pre-wrap;
}
</style>
