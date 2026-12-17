import { ref } from 'vue'

// Одинаковое состояние загрузки и ошибки нужно каталогу, ресторану, кабинету и истории.
export function useLoad() {
  const loading = ref(false)
  const error = ref('')
  let latestRequest = 0

  async function load(request) {
    const requestId = ++latestRequest
    loading.value = true
    error.value = ''
    try {
      return await request()
    } catch (problem) {
      if (requestId === latestRequest) error.value = problem.message
      return null
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  return { loading, error, load }
}
