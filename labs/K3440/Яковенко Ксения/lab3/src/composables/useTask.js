import { ref } from 'vue'
// Одинаковая обработка ожидания и ошибок в разных формах.
export function useTask() {
  const busy = ref(false)
  const error = ref('')
  async function run(action) {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      await action()
      return true
    } catch (problem) {
      error.value = problem.message
      return false
    } finally {
      busy.value = false
    }
  }
  return { busy, error, run }
}
