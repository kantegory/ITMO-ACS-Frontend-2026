import { ref, watch } from 'vue'
const theme = ref(
  localStorage.getItem('prigotovili-theme') === 'dark' ? 'dark' : 'light',
)
watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value
    localStorage.setItem('prigotovili-theme', value)
  },
  { immediate: true },
)
export function useTheme() {
  return {
    theme,
    toggle: () => {
      theme.value = theme.value === 'dark' ? 'light' : 'dark'
    },
  }
}
