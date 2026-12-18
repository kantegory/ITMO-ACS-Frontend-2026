import { reactive, toRefs, ref } from 'vue'
import { api } from '../api/index.js'
import { useAuth } from './useAuth.js'

const state = reactive({
  recipes: [],
  profiles: [],
  ingredients: [],
  comments: [],
  social: [],
  loading: true,
  loadError: '',
})
const socialBusy = ref(false)
const equal = (a, b) => String(a) === String(b)
export function useRecipes() {
  const { user } = useAuth()
  async function load() {
    state.loadError = ''
    try {
      const names = ['recipes', 'profiles', 'ingredients', 'comments', 'social']
      const responses = await Promise.all(
        names.map((name) => api.get(`/${name}`)),
      )
      names.forEach((name, index) => {
        state[name] = responses[index].data
      })
    } catch (error) {
      state.loadError = error.message
      throw error
    } finally {
      state.loading = false
    }
  }
  const profile = (id) => state.profiles.find((item) => equal(item.id, id))
  const recipe = (id) => state.recipes.find((item) => equal(item.id, id))
  const ownSocial = () =>
    state.social.find((item) => equal(item.userId, user.value?.id))
  const has = (kind, id) =>
    !!user.value &&
    (ownSocial()?.[kind] || []).some((value) => equal(value, id))
  const count = (kind, id) =>
    state.social.filter((item) =>
      (item[kind] || []).some((value) => equal(value, id)),
    ).length
  async function toggle(kind, id) {
    if (!user.value) throw new Error('Сначала войдите в аккаунт.')
    if (socialBusy.value) return
    socialBusy.value = true
    try {
      const row = ownSocial()
      const values = row?.[kind] || []
      const next = has(kind, id)
        ? values.filter((value) => !equal(value, id))
        : [...values, id]
      const response = row
        ? await api.patch(`/social/${row.id}`, { [kind]: next })
        : await api.post('/social', {
            id: user.value.id,
            userId: user.value.id,
            saved: [],
            likes: [],
            following: [],
            [kind]: next,
          })
      state.social = [
        ...state.social.filter((item) => !equal(item.id, response.data.id)),
        response.data,
      ]
    } finally {
      socialBusy.value = false
    }
  }
  async function addComment(recipeId, text) {
    if (!user.value) throw new Error('Сначала войдите в аккаунт.')
    const { data } = await api.post('/comments', {
      recipeId,
      userId: user.value.id,
      name: user.value.name,
      text,
      date: new Date().toISOString(),
    })
    state.comments.push(data)
  }
  async function publish(fields) {
    if (!user.value) throw new Error('Сначала войдите в аккаунт.')
    const { data } = await api.post('/recipes', {
      ...fields,
      authorId: user.value.id,
      userId: user.value.id,
      date: new Date().toISOString().slice(0, 10),
      likes: 0,
    })
    state.recipes.push(data)
    return data
  }
  return {
    ...toRefs(state),
    socialBusy,
    load,
    profile,
    recipe,
    has,
    count,
    toggle,
    addComment,
    publish,
  }
}
