<script setup>
import { onMounted, ref } from 'vue'
import { api, errorMessage } from '../api.js'

const posts = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    posts.value = (await api.get('/posts')).data
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <h1>Блог о здоровье и питании</h1>
  <p v-if="loading" role="status">Загрузка…</p>
  <p v-else-if="error" role="alert">{{ error }}</p>
  <article v-for="post in posts" :key="post.id" class="panel mb-3">
    <h2>{{ post.title }}</h2>
    <p>{{ post.body }}</p>
  </article>
</template>
