import { ref } from 'vue'

export function useAction() {
  const pending = ref(false)
  const error = ref('')

  async function run(task) {
    if (pending.value) return false
    error.value = ''
    pending.value = true
    try {
      await task()
      return true
    } catch (cause) {
      error.value = cause.message
      return false
    } finally {
      pending.value = false
    }
  }

  return { error, pending, run }
}
