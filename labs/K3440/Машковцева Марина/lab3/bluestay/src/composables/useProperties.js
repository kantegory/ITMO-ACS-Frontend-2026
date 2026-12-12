import { ref, onMounted } from 'vue'
import { getProperties } from '@/api/properties'

export function useProperties() {
  const properties = ref([])
  const loading = ref(true)
  const error = ref('')

  async function loadProperties() {
    loading.value = true
    error.value = ''

    try {
      properties.value = await getProperties()
    } catch {
      error.value = 'Не удалось загрузить объявления'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadProperties)

  return {
    properties,
    loading,
    error,
    loadProperties
  }
}
