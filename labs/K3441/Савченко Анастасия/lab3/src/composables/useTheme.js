import { ref, computed } from 'vue'

const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const theme = ref(localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light'))

document.documentElement.dataset.theme = theme.value

const useTheme = () => {
  const isDark = computed(() => theme.value === 'dark')

  const toggleTheme = () => {
    theme.value = isDark.value ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme.value
    localStorage.setItem('theme', theme.value)
  }

  return { isDark, toggleTheme }
}

export default useTheme
