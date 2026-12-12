import { ref, onMounted } from 'vue'
import { getMessages } from '@/api/messages'
import { useAuthStore } from '@/stores/auth'
export function useMessages() {
  const auth = useAuthStore()
  const messages = ref([])
  const loading = ref(true)
  const error = ref('')
  async function loadMessages() {
    loading.value = true
    error.value = ''
    try {
      messages.value = (await getMessages(auth.user.id)).slice().reverse()
    } catch {
      error.value = 'Не удалось загрузить историю сообщений.'
    } finally {
      loading.value = false
    }
  }
  onMounted(loadMessages)
  return { messages, loading, error, loadMessages }
}
