<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

const date = computed(() => {
  const value = new Date(
    props.message.createdAt || props.message.date
  )

  return Number.isNaN(value.getTime())
    ? ''
    : value.toLocaleString('ru-RU')
})
</script>

<template>
  <article class="message-card">
    <div class="message-header">
      <div>
        <h3 class="message-title">
          <RouterLink :to="`/property/${message.propertyId}`">
            {{ message.propertyTitle || 'Объявление' }}
          </RouterLink>
        </h3>

        <p v-if="date" class="message-date mb-0">
          {{ date }}
        </p>
      </div>

      <span class="status-label status-active">
        {{ message.status || 'Отправлено' }}
      </span>
    </div>

    <p v-if="message.owner" class="message-owner">
      Владелец: {{ message.owner }}
    </p>

    <p class="message-text">
      {{ message.text || message.message }}
    </p>
  </article>
</template>

<style scoped>
.message-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.message-title {
  font-size: 1.05rem;
  font-weight: 600;
  margin-bottom: 0.375rem;
}

.message-title a {
  color: inherit;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

.message-title a:hover {
  text-decoration: underline;
  opacity: 0.8;
}

.message-date {
  font-size: 0.85rem;
}

.message-owner {
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}

.message-text {
  margin-bottom: 0;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.status-label {
  flex-shrink: 0;
  font-size: 0.8rem;
}
</style>
