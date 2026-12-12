import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export function useAuth() {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const pending = ref(false)
  const error = ref('')

  async function submit(action) {
    if (pending.value) return
    pending.value = true
    error.value = ''
    try {
      await action()
      const redirect = route.query.redirect
      const target = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') && !redirect.includes('\\') ? redirect : '/profile'
      await router.replace(target)
    } catch (err) {
      error.value = err.response?.status === 400 || err.response?.status === 401
        ? 'Проверьте введённые данные. Возможно, аккаунт уже существует или пароль неверен.'
        : 'Не удалось выполнить запрос. Попробуйте ещё раз.'
    } finally {
      pending.value = false
    }
  }
  return { auth, pending, error, submit }
}
