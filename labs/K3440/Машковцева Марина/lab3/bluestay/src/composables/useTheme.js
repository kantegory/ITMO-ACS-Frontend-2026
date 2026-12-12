import { ref, computed, watch } from 'vue'

const storageKey = 'bluestay-theme'
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')

function getTheme() {
  const savedTheme = localStorage.getItem(storageKey)

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }

  return systemTheme.matches ? 'dark' : 'light'
}

const theme = ref(getTheme())

watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value
    document.documentElement.dataset.bsTheme = value
  },
  { immediate: true }
)

systemTheme.addEventListener('change', () => {
  if (!localStorage.getItem(storageKey)) {
    theme.value = getTheme()
  }
})

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')

  function toggleTheme() {
    theme.value = isDark.value ? 'light' : 'dark'
    localStorage.setItem(storageKey, theme.value)
  }

  return {
    theme,
    isDark,
    toggleTheme
  }
}
