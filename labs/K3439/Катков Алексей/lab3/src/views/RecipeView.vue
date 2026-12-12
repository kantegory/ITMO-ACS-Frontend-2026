<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import RecipeComments from '../components/RecipeComments.vue'
import RequestState from '../components/RequestState.vue'
import { useAction } from '../composables/useAction.js'
import { useResource } from '../composables/useResource.js'
import { loginLocation } from '../router.js'
import { session } from '../session.js'
import { same } from '../validation.js'

const route = useRoute()
const router = useRouter()
const user = computed(() => session.value?.user)
const login = computed(() => loginLocation(route))
const id = computed(() => String(route.params.id))
const draft = ref('')
const notice = ref('')
const videoOpen = ref(false)
const { pending, error: actionError, run } = useAction()

const { data, error, loading, reload } = useResource(async signal => {
  const params = { recipeId: id.value }
  const [recipe, comments, likes, saved, authors] = await Promise.all([
    api('/recipes/' + encodeURIComponent(id.value), { signal }),
    api('/comments', { params, signal }),
    api('/likes', { params, signal }),
    user.value ? api('/saved', { params, signal }) : [],
    api('/authors', { signal }),
  ])
  return { recipe, comments, likes, saved, authors }
}, [id, () => session.value?.accessToken])

const recipe = computed(() => data.value?.recipe)
const authorName = computed(() => data.value?.authors.find(author => same(author.id, recipe.value.userId))?.name || 'Автор')
const liked = computed(() => data.value?.likes.find(like => same(like.userId, user.value?.id)))
const bookmark = computed(() => data.value?.saved.find(item => same(item.recipeId, id.value)))
const imageUrl = computed(() => import.meta.env.BASE_URL + recipe.value?.image)

watch(recipe, value => {
  if (value) document.title = value.title + ' - Щепотка'
})
watch(id, () => {
  draft.value = ''
  notice.value = ''
  actionError.value = ''
  videoOpen.value = false
})

async function update(path, options, message) {
  if (!user.value) {
    await router.push(login.value)
    return false
  }
  const currentId = id.value
  notice.value = ''
  return run(async () => {
    await api(path, options)
    if (currentId !== id.value) return
    await reload()
    notice.value = message
  })
}

function toggle(resource, item, added, removed) {
  if (item) return update('/' + resource + '/' + item.id, { method: 'DELETE' }, removed)
  return update('/' + resource, { method: 'POST', body: { recipeId: Number(id.value) } }, added)
}

async function addComment() {
  const currentId = id.value
  const text = draft.value
  const saved = await update('/comments', { method: 'POST', body: { recipeId: Number(currentId), text } }, 'Комментарий добавлен.')
  if (saved && currentId === id.value && draft.value === text) draft.value = ''
}

function removeComment(commentId) {
  return update('/comments/' + commentId, { method: 'DELETE' }, 'Комментарий удалён.')
}
</script>

<template>
  <p><RouterLink :to="{ name: 'catalog' }">К списку рецептов</RouterLink></p>
  <RequestState :loading="loading" :error="error" @retry="reload" />
  <article v-if="recipe" :aria-busy="loading">
    <h1>{{ recipe.title }}</h1>
    <p>{{ recipe.description }}</p>
    <p>{{ recipe.type }}, {{ recipe.minutes }} мин, порций: {{ recipe.servings }}. Сложность: {{ recipe.difficulty }}.</p>
    <p>Автор: <RouterLink :to="{ name: 'author', params: { id: recipe.userId } }">{{ authorName }}</RouterLink></p>
    <img class="detail-photo" :src="imageUrl" :alt="recipe.title" width="208" height="208">
    <div class="actions mt-3">
      <button class="btn btn-outline-secondary btn-sm" type="button" :aria-pressed="Boolean(liked)" :disabled="pending"
        @click="toggle('likes', liked, 'Рецепт отмечен.', 'Отметка снята.')">
        {{ liked ? 'Убрать лайк' : 'Нравится' }} ({{ data.likes.length }})
      </button>
      <button class="btn btn-outline-secondary btn-sm" type="button" :aria-pressed="Boolean(bookmark)" :disabled="pending"
        @click="toggle('saved', bookmark, 'Рецепт сохранён.', 'Рецепт убран из сохранённых.')">
        {{ bookmark ? 'Убрать из сохранённых' : 'Сохранить рецепт' }}
      </button>
    </div>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <p v-if="actionError" class="form-error" role="alert">{{ actionError }}</p>
    <section class="section" aria-labelledby="ingredients-title">
      <h2 id="ingredients-title">Ингредиенты</h2>
      <ul>
        <li v-for="(item, index) in recipe.ingredients" :key="index">{{ item.name }} - {{ item.amount }}</li>
      </ul>
    </section>
    <section class="section" aria-labelledby="steps-title">
      <h2 id="steps-title">Приготовление</h2>
      <ol>
        <li v-for="(step, index) in recipe.steps" :key="index">{{ step }}</li>
      </ol>
      <details v-if="recipe.video" class="recipe-video" :open="videoOpen" @toggle="videoOpen = $event.target.open">
        <summary>Видео приготовления</summary>
        <iframe v-if="videoOpen" :src="'https://www.youtube-nocookie.com/embed/' + recipe.video"
          :title="'Видео: ' + recipe.title" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        <a :href="'https://www.youtube.com/watch?v=' + recipe.video" target="_blank" rel="noopener noreferrer">Открыть на YouTube</a>
      </details>
    </section>
    <RecipeComments v-model="draft" :authors="data.authors" :comments="data.comments" :user="user" :login="login"
      :pending="pending" @add="addComment" @remove="removeComment" />
  </article>
</template>
