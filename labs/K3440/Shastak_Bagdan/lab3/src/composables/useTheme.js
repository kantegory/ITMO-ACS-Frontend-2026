import { ref, watch } from 'vue'

const isDark = ref(localStorage.getItem('jobhub-theme') === 'dark' || (!localStorage.getItem('jobhub-theme') && matchMedia('(prefers-color-scheme: dark)').matches))
watch(isDark, (value) => {
  document.documentElement.dataset.theme = value ? 'dark' : 'light'
  document.documentElement.dataset.bsTheme = value ? 'dark' : 'light'
  localStorage.setItem('jobhub-theme', value ? 'dark' : 'light')
}, { immediate: true })
export function useTheme() {
  return { isDark, toggleTheme: () => { isDark.value = !isDark.value } }
}
