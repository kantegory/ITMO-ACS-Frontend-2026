<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api.js'
import ProfileEditor from '../components/ProfileEditor.vue'
import RecipeList from '../components/RecipeList.vue'
import RequestState from '../components/RequestState.vue'
import { useResource } from '../composables/useResource.js'
import { session } from '../session.js'
import { same } from '../validation.js'

const route = useRoute()
const user = computed(() => session.value?.user)
const savedSection = ref()
const notice = ref('')
const { data, error, loading, reload } = useResource(async signal => {
  const [saved, follows, recipes, likes, authors] = await Promise.all([
    api('/saved', { signal }),
    api('/follows', { signal }),
    api('/recipes', { signal }),
    api('/likes', { signal }),
    api('/authors', { signal }),
  ])
  return { saved, follows, recipes, likes, authors }
})

const bookmarks = computed(() => data.value?.recipes.filter(recipe =>
  data.value.saved.some(item => same(item.recipeId, recipe.id))) || [])
const own = computed(() => data.value?.recipes.filter(recipe => same(recipe.userId, user.value?.id)) || [])
const names = computed(() => new Map(data.value?.authors.map(author => [String(author.id), author.name])))

watch([() => route.hash, () => Boolean(data.value)], async ([hash, loaded]) => {
  if (hash !== '#saved' || !loaded) return
  await nextTick()
  savedSection.value?.focus({ preventScroll: true })
  savedSection.value?.scrollIntoView()
}, { immediate: true })

async function profileUpdated() {
  notice.value = 'Профиль обновлён.'
  await reload()
}
</script>

<template>
  <h1>Личный кабинет</h1>
  <template v-if="user">
    <p class="mb-1"><strong>{{ user.name }}</strong> ({{ user.email }})</p>
    <p v-if="user.bio">{{ user.bio }}</p>
    <ProfileEditor :user="user" @updated="profileUpdated" />
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
  </template>
  <RequestState :loading="loading" :error="error" @retry="reload" />
  <div v-if="data" :aria-busy="loading">
    <section id="saved" ref="savedSection" class="section" tabindex="-1" aria-labelledby="saved-title">
      <h2 id="saved-title">Сохранённые рецепты</h2>
      <RecipeList :recipes="bookmarks" :authors="data.authors" :likes="data.likes" />
    </section>
    <section class="section" aria-labelledby="publications-title">
      <h2 id="publications-title">Мои публикации</h2>
      <p><RouterLink :to="{ name: 'publish' }">Добавить рецепт</RouterLink></p>
      <RecipeList :recipes="own" :authors="data.authors" :likes="data.likes" />
    </section>
    <section class="section" aria-labelledby="following-title">
      <h2 id="following-title">Подписки</h2>
      <ul v-if="data.follows.length">
        <li v-for="follow in data.follows" :key="follow.id">
          <RouterLink :to="{ name: 'author', params: { id: follow.authorId } }">
            {{ names.get(String(follow.authorId)) || 'Автор' }}
          </RouterLink>
        </li>
      </ul>
      <p v-else>Подписок нет.</p>
    </section>
  </div>
</template>
