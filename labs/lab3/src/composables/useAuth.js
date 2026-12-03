import { ref, readonly } from 'vue'

const storageKey = 'stolik_session'
const session = ref(readSession())

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (!saved?.accessToken || !saved?.userId) return null
    const token = saved.accessToken.split('.')[1]
    const payload = JSON.parse(atob(token.replace(/-/g, '+').replace(/_/g, '/')))
    if (payload.exp * 1000 <= Date.now() || String(payload.sub) !== String(saved.userId)) {
      localStorage.removeItem(storageKey)
      return null
    }
    return saved
  } catch {
    localStorage.removeItem(storageKey)
    return null
  }
}

export function getSession() {
  const saved = readSession()
  if (saved?.accessToken !== session.value?.accessToken || saved?.userId !== session.value?.userId) session.value = saved
  return session.value
}

export function saveSession(accessToken) {
  const payload = JSON.parse(atob(accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  const saved = { accessToken, userId: payload.sub }
  localStorage.setItem(storageKey, JSON.stringify(saved))
  session.value = saved
}

export function clearSession() {
  localStorage.removeItem(storageKey)
  session.value = null
}

export function useAuth() {
  getSession()
  return { session: readonly(session), saveSession, clearSession, getSession }
}
