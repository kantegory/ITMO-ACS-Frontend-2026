<script setup>
import { ref } from 'vue'
import { useMessages } from '@/composables/useMessages'
import MessageCard from '@/components/MessageCard.vue'
const { messages, loading, error } = useMessages()
const tab = ref('messages')
</script>
<template>
  <section class="container py-5">
    <RouterLink to="/profile" class="back-link">← Личный кабинет</RouterLink>
    <h1 class="page-title mb-4">История сообщений и сделок</h1>
    <div class="nav history-tabs mb-4" aria-label="Разделы истории">
      <button type="button" class="nav-link" :class="{ active: tab === 'messages' }" :aria-pressed="tab === 'messages'" @click="tab = 'messages'">Сообщения</button>
      <button type="button" class="nav-link" :class="{ active: tab === 'deals' }" :aria-pressed="tab === 'deals'" @click="tab = 'deals'">Сделки</button>
    </div>
    <template v-if="tab === 'messages'">
      <p v-if="loading" role="status">Загрузка...</p>
      <p v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <p v-else-if="!messages.length" class="empty-message">У вас пока нет сообщений.</p>
      <template v-else><MessageCard v-for="message in messages" :key="message.id" :message="message" /></template>
    </template>
    <p v-else class="empty-message">Сделок пока нет.</p>
  </section>
</template>
