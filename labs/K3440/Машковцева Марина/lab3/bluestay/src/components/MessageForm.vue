<script setup>
import { ref } from 'vue'
import { sendMessage } from '@/api/messages'
import { useAuthStore } from '@/stores/auth'
const props = defineProps({ property: { type: Object, required: true } })
const auth = useAuthStore()
const text = ref('')
const pending = ref(false)
const error = ref('')
const success = ref(false)
async function submit() {
  if (!text.value.trim() || pending.value) return
  pending.value = true
  error.value = ''
  success.value = false
  try {
    await sendMessage({ userId: auth.user.id, propertyId: props.property.id, propertyTitle: props.property.title, owner: props.property.owner, text: text.value.trim(), createdAt: new Date().toISOString(), status: 'Отправлено' })
    text.value = ''
    success.value = true
  } catch (err) {
    error.value = err.response?.status === 401 ? 'Сессия истекла. Войдите в аккаунт повторно.' : 'Не удалось отправить сообщение.'
  } finally {
    pending.value = false
  }
}
</script>
<template>
  <form @submit.prevent="submit">
    <label for="message-text" class="form-label">Сообщение владельцу</label>
    <textarea id="message-text" v-model.trim="text" class="form-control mb-3" rows="4" required placeholder="Здравствуйте! Меня интересует ваше объявление."></textarea>
    <button type="submit" class="btn btn-primary w-100" :disabled="pending || !text">{{ pending ? 'Отправка...' : 'Отправить сообщение' }}</button>
    <p v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</p>
    <p v-if="success" class="alert alert-success mt-3" role="status">Сообщение отправлено. <RouterLink to="/history">Перейти к истории</RouterLink></p>
  </form>
</template>
