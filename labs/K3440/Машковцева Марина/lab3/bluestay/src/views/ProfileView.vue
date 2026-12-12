<script setup>
import { useAuthStore } from '@/stores/auth'
import { useMessages } from '@/composables/useMessages'
import MessageCard from '@/components/MessageCard.vue'

const auth = useAuthStore()
const { messages, loading, error } = useMessages()
</script>

<template>
  <section class="container py-5">
    <h1 class="page-title mb-4">Личный кабинет</h1>

    <div class="row g-4 align-items-start">
      <div class="col-lg-3">
        <div class="profile-panel">
          <h2 class="panel-title">Мой профиль</h2>

          <div class="profile-field">
            <span class="field-label">Имя</span>
            <p class="profile-name">{{ auth.user?.name }}</p>
          </div>

          <div class="profile-field">
            <span class="field-label">Электронная почта</span>
            <p class="profile-email">{{ auth.user?.email }}</p>
          </div>

          <RouterLink
            to="/history"
            class="btn btn-primary w-100"
          >
            История обращений
          </RouterLink>
        </div>
      </div>

      <div class="col-lg-9">
        <div class="profile-panel">
          <div class="messages-header">
            <h2 class="panel-title mb-0">
              Последние сообщения
            </h2>

            <RouterLink
              to="/catalog"
              class="btn btn-outline-primary btn-sm"
            >
              Найти жильё
            </RouterLink>
          </div>

          <p v-if="loading" role="status">
            Загрузка...
          </p>

          <p
            v-else-if="error"
            role="alert"
            class="alert alert-danger"
          >
            {{ error }}
          </p>

          <p v-else-if="!messages.length" class="empty-message mb-0">
            У вас пока нет сообщений.
          </p>

          <div v-else class="messages-list">
            <MessageCard
              v-for="message in messages.slice(0, 3)"
              :key="message.id"
              :message="message"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
}

.profile-field {
  margin-bottom: 1.25rem;
}

.field-label {
  display: block;
  font-size: 0.875rem;
  opacity: 0.75;
  margin-bottom: 0.25rem;
}

.profile-name {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0;
  overflow-wrap: anywhere;
}

.profile-email {
  font-size: 0.95rem;
  margin-bottom: 0;
  overflow-wrap: anywhere;
}

.messages-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.messages-list :deep(.message-card) {
  margin-bottom: 0;
}
</style>
