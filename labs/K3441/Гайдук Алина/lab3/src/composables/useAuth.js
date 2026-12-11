import { readonly, ref, shallowRef } from 'vue'
import { getMe, requestToken } from '../api/auth.js'
import api from '../api/instance.js'

const tokenKey = 'recipes.access-token'
const user = shallowRef(null)
const restoring = ref(false)
const restoreFailed = ref(false)
let pendingRestore

function readToken() {
  try {
    return sessionStorage.getItem(tokenKey)
  } catch {
    return null
  }
}

function resetSessionState() {
  pendingRestore = undefined
  user.value = null
  restoring.value = false
  restoreFailed.value = false
}

function logout() {
  sessionStorage.removeItem(tokenKey)
  resetSessionState()
}

function expireSession() {
  try {
    logout()
  } catch {
    resetSessionState()
    restoreFailed.value = true
  }
}

async function checkSession(request) {
  const isCurrent = () => pendingRestore === request && readToken() === request.token

  try {
    const currentUser = await getMe(request.token)
    if (!isCurrent()) return null
    user.value = currentUser
    restoreFailed.value = false
    return currentUser
  } catch (error) {
    if (isCurrent()) {
      user.value = null
      if (error.response?.status === 401) {
        expireSession()
      } else {
        restoreFailed.value = true
      }
    }
    return null
  } finally {
    if (pendingRestore === request) {
      pendingRestore = undefined
      restoring.value = false
    }
  }
}

async function restoreSession() {
  const token = readToken()
  if (!token) {
    resetSessionState()
    return null
  }
  if (pendingRestore?.token === token) return pendingRestore.promise

  const request = { token }
  pendingRestore = request
  restoring.value = true
  request.promise = checkSession(request)
  return request.promise
}

async function authenticate(endpoint, credentials, signal) {
  const token = await requestToken(endpoint, credentials, signal)
  signal.throwIfAborted()
  sessionStorage.setItem(tokenKey, token)
  resetSessionState()
}

export async function requestAsUser(config) {
  const token = readToken()
  if (!token || !user.value) throw new Error('Войдите, чтобы продолжить.')

  try {
    const { data } = await api.request({
      ...config,
      headers: { Authorization: `Bearer ${token}` },
    })
    return data
  } catch (error) {
    if (error.response?.status === 401 && readToken() === token) expireSession()
    throw error
  }
}

export function useAuth() {
  return {
    user: readonly(user),
    restoring: readonly(restoring),
    restoreFailed: readonly(restoreFailed),
    authenticate,
    restoreSession,
    logout,
  }
}
