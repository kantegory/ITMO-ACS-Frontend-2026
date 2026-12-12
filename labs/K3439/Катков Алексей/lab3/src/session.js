import { readonly, shallowRef } from 'vue'

const key = 'shchepotka-lab3-session'

function readSession() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key))
    return typeof stored?.accessToken === 'string' && stored.user?.id != null ? stored : null
  } catch {
    return null
  }
}

const value = shallowRef(readSession())
export const session = readonly(value)

export function saveSession(next) {
  value.value = next
  try {
    if (next) sessionStorage.setItem(key, JSON.stringify(next))
    else sessionStorage.removeItem(key)
  } catch {}
}
