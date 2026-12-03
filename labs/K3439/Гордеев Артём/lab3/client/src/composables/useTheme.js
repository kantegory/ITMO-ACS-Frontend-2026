import { ref, computed, onMounted, onUnmounted } from 'vue'

const currentTheme = ref('light')
let listenersInitialized = false

function detectInitialTheme() {
  const saved = localStorage.getItem('theme')
  if (saved === 'dark' || saved === 'light') return saved
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function applyTheme(theme) {
  currentTheme.value = theme
  document.documentElement.setAttribute('data-theme', theme)
  if (document.body) {
    document.body.setAttribute('data-theme', theme)
  }
}

export function useTheme() {
  const isDark = computed(() => currentTheme.value === 'dark')

  function toggleTheme() {
    const next = isDark.value ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    applyTheme(next)
  }

  let mediaQuery = null
  const handleSystemChange = (e) => {
    if (!localStorage.getItem('theme')) {
      applyTheme(e.matches ? 'dark' : 'light')
    }
  }

  onMounted(() => {
    applyTheme(detectInitialTheme())
    if (!listenersInitialized && window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      mediaQuery.addEventListener('change', handleSystemChange)
      listenersInitialized = true
    }
  })

  onUnmounted(() => {
    if (mediaQuery) {
      mediaQuery.removeEventListener('change', handleSystemChange)
      listenersInitialized = false
    }
  })

  return {
    theme: currentTheme,
    isDark,
    toggleTheme
  }
}
