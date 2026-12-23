import { ref } from 'vue'

const useRequest = () => {
  const isLoading = ref(false)
  const error = ref('')

  const run = async (action, errorMessage = 'Не удалось загрузить данные') => {
    isLoading.value = true
    error.value = ''

    try {
      return await action()
    } catch (requestError) {
      error.value = requestError.response ? errorMessage : 'Сервер недоступен, попробуйте позже'
    } finally {
      isLoading.value = false
    }
  }

  return { isLoading, error, run }
}

export default useRequest
