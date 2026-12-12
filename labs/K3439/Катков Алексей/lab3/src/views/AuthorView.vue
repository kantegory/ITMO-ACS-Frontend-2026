<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import RecipeList from '../components/RecipeList.vue'
import RequestState from '../components/RequestState.vue'
import { useAction } from '../composables/useAction.js'
import { useResource } from '../composables/useResource.js'
import { loginLocation } from '../router.js'
import { session } from '../session.js'
import { same } from '../validation.js'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.id))
const user = computed(() => session.value?.user)
const notice = ref('')
const { pending, error: actionError, run } = useAction()
const { data, error, loading, reload } = useResource(async signal => {
  const [author, recipes, likes, follows] = await Promise.all([
    api('/authors/' + encodeURIComponent(id.value), { signal }),
    api('/recipes', { params: { authorId: id.value }, signal }),
    api('/likes', { signal }),
    user.value ? api('/follows', { signal }) : [],
  ])
  return { author, recipes, likes, follows }
}, [id, () => session.value?.accessToken])
const follow = computed(() => data.value?.follows.find(item => same(item.authorId, id.value)))

watch(data, value => {
  if (value) document.title = value.author.name + ' - Щепотка'
})
watch(id, () => {
  notice.value = ''
  actionError.value = ''
})

async function toggleFollow() {
  if (!user.value) return router.push(loginLocation(route))
  const item = follow.value
  const currentId = id.value
  notice.value = ''
  return run(async () => {
    if (item) await api('/follows/' + item.id, { method: 'DELETE' })
    else await api('/follows', { method: 'POST', body: { authorId: Number(currentId) } })
    if (currentId !== id.value) return
    await reload()
    notice.value = item ? 'Подписка отменена.' : 'Вы подписались на автора.'
  })
}
</script>

<template>
  <RequestState :loading="loading" :error="error" @retry="reload" />
  <div v-if="data" :aria-busy="loading">
    <h1>{{ data.author.name }}</h1>
    <p v-if="data.author.bio">{{ data.author.bio }}</p>
    <RouterLink v-if="same(user?.id, data.author.id)" :to="{ name: 'profile' }">Мой профиль</RouterLink>
    <button v-else class="btn btn-outline-secondary btn-sm" type="button" :aria-pressed="Boolean(follow)"
      :disabled="pending" @click="toggleFollow">{{ follow ? 'Отписаться' : 'Подписаться' }}</button>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <p v-if="actionError" class="form-error" role="alert">{{ actionError }}</p>
    <section class="section" aria-labelledby="author-recipes">
      <h2 id="author-recipes">Рецепты автора</h2>
      <RecipeList :recipes="data.recipes" :authors="[data.author]" :likes="data.likes" />
    </section>
  </div>
</template>
