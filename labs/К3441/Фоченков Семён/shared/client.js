export async function request(path, data) {
  const response = await fetch('/api/' + path, data ? {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
  } : {})
  if (response.status === 204) return null
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || 'Запрос не выполнен.')
  return payload
}
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
export function preferredTheme() {
  const saved = localStorage.getItem('theme')
  if (saved === 'dark' || saved === 'light') return saved
  return systemTheme.matches ? 'dark' : 'light'
}

export function applyTheme(value) {
  document.documentElement.dataset.theme = value
}

export function chooseTheme(value) {
  localStorage.setItem('theme', value)
  applyTheme(value)
}

export function followTheme(onChange) {
  const update = () => onChange(preferredTheme())
  const onStorage = event => {
    if (event.key === 'theme' || event.key === null) update()
  }
  systemTheme.addEventListener('change', update)
  window.addEventListener('storage', onStorage)
  return () => {
    systemTheme.removeEventListener('change', update)
    window.removeEventListener('storage', onStorage)
  }
}

export const delta = (a,b) => (b > a ? '+' : '') + (b-a)
