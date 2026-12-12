import { computed, ref } from 'vue'

const savedIds = ref(JSON.parse(localStorage.getItem('careerly-saved-jobs') || '[]').map(String))
export function useSavedJobs() {
  const count = computed(() => savedIds.value.length)
  function isSaved(id) { return savedIds.value.includes(String(id)) }
  function toggleSaved(id) {
    const key = String(id)
    savedIds.value = isSaved(key) ? savedIds.value.filter((saved) => saved !== key) : [...savedIds.value, key]
    localStorage.setItem('careerly-saved-jobs', JSON.stringify(savedIds.value))
  }
  return { savedIds, count, isSaved, toggleSaved }
}
