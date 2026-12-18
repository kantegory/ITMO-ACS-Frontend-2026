import { computed } from 'vue'
import { api, session, setSession } from '../api/index.js'

const user = computed(() => session.value?.user || null)
export function useAuth() {
  async function authenticate(path, credentials) {
    const { data } = await api.post(path, credentials)
    setSession(data)
    const id = data.user.id
    const [profiles, social] = await Promise.all([
      api.get('/profiles'),
      api.get('/social'),
    ])
    if (!profiles.data.some((item) => String(item.userId) === String(id))) {
      await api.post('/profiles', {
        id,
        userId: id,
        name: data.user.name || 'Кулинар',
        handle: `cook${id}`,
        bio: '',
        followers: 0,
        posts: [],
      })
    }
    if (!social.data.some((item) => String(item.userId) === String(id))) {
      await api.post('/social', {
        id,
        userId: id,
        saved: [],
        likes: [],
        following: [],
      })
    }
  }
  async function restore() {
    if (!user.value) return
    try {
      const { data } = await api.get(`/users/${user.value.id}`)
      setSession({ ...session.value, user: data })
    } catch (error) {
      if (error.status !== 401) throw error
    }
  }
  async function editProfile(name, bio) {
    const id = user.value.id
    await api.patch(`/profiles/${id}`, { name, bio })
    const { data } = await api.patch(`/users/${id}`, { name, bio })
    setSession({ ...session.value, user: data })
  }
  return {
    user,
    authenticate,
    restore,
    editProfile,
    logout: () => setSession(null),
  }
}
