const savedTheme = localStorage.getItem('theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

document.documentElement.dataset.theme = savedTheme || (prefersDark ? 'dark' : 'light')

function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
  updateThemeButton()
}

function updateThemeButton() {
  const button = document.querySelector('#themeToggle')
  const isDark = document.documentElement.dataset.theme === 'dark'

  button.querySelector('span').textContent = isDark ? 'Светлая тема' : 'Тёмная тема'
  button.querySelector('use').setAttribute('href', isDark ? 'img/sprite.svg#sun' : 'img/sprite.svg#moon')
  button.setAttribute('aria-pressed', isDark)
}

document.addEventListener('DOMContentLoaded', () => {
  updateThemeButton()

  document.querySelector('#themeToggle').addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark'
    setTheme(isDark ? 'light' : 'dark')
  })
})
