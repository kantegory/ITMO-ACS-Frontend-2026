<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getProfile } from '../api/profile.js'
import ProfileRecipeList from '../components/ProfileRecipeList.vue'
import PublishRecipeForm from '../components/PublishRecipeForm.vue'
import { useAsyncData } from '../composables/useAsyncData.js'
import { useAuth } from '../composables/useAuth.js'

const router = useRouter()
const { user, logout } = useAuth()
const logoutFailed = ref(false)
let signingOut = false

const { data: profile, error, loading, reload } = useAsyncData(
  signal => user.value ? getProfile(user.value.id, signal) : null,
  () => user.value?.id,
)

watch(user, currentUser => {
  if (!currentUser && !signingOut) void router.replace({ name: 'login' })
})

async function exitProfile() {
  logoutFailed.value = false
  signingOut = true
  try {
    logout()
    await router.replace({ name: 'catalog' })
  } catch {
    signingOut = false
    logoutFailed.value = true
  }
}

function addPublication(recipe) {
  if (!profile.value) {
    void reload()
    return
  }

  const { publishedRecipes } = profile.value
  if (!publishedRecipes.some(published => published.id === recipe.id)) {
    profile.value = { ...profile.value, publishedRecipes: [...publishedRecipes, recipe] }
  }
}
</script>

<template>
  <template v-if="user">
    <header class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="page-title mb-2">Личный кабинет</h1>
        <p class="text-body-secondary text-break mb-0">{{ user.name }}</p>
      </div>
      <button class="btn btn-outline-secondary" type="button" @click="exitProfile">Выйти</button>
    </header>
    <p v-if="logoutFailed" class="text-danger mb-3" role="alert">Не удалось выйти. Попробуйте ещё раз.</p>
    <p v-if="loading" class="text-body-secondary" role="status">Загрузка кабинета…</p>
    <div v-else-if="error" class="surface content-panel">
      <p class="mb-3" role="alert">Не удалось загрузить данные кабинета.</p>
      <button class="btn btn-outline-secondary" type="button" @click="reload">Повторить</button>
    </div>
    <div v-else-if="profile" class="row g-4">
      <div class="col-md-6">
        <section class="surface content-panel" aria-labelledby="saved-title">
          <h2 id="saved-title" class="h4 mb-3">Сохранённые рецепты</h2>
          <ProfileRecipeList v-if="profile.savedRecipes.length" :recipes="profile.savedRecipes" />
          <p v-else class="text-body-secondary mb-0">Здесь появятся сохранённые рецепты.</p>
        </section>
      </div>
      <div class="col-md-6">
        <section class="surface content-panel" aria-labelledby="published-title">
          <h2 id="published-title" class="h4 mb-3">Мои публикации</h2>
          <ProfileRecipeList v-if="profile.publishedRecipes.length" :recipes="profile.publishedRecipes" />
          <ul
            v-if="profile.posts.length"
            class="divided-list list-unstyled mb-0"
            :class="{ 'mt-3': profile.publishedRecipes.length }"
            aria-label="Заметки блога"
          >
            <li v-for="post in profile.posts" :key="post.id" class="text-break">
              <strong>{{ post.title }}</strong>
              <p class="text-body-secondary mb-0">{{ post.text }}</p>
            </li>
          </ul>
          <p v-if="!profile.publishedRecipes.length && !profile.posts.length" class="text-body-secondary mb-0">
            Здесь появятся ваши публикации.
          </p>
        </section>
      </div>
      <div class="col-md-6">
        <section class="surface content-panel" aria-labelledby="following-title">
          <h2 id="following-title" class="h4 mb-3">Подписки</h2>
          <ul v-if="profile.follows.length" class="divided-list list-unstyled mb-0">
            <li v-for="follow in profile.follows" :key="follow.id" class="text-break">{{ follow.author }}</li>
          </ul>
          <p v-else class="text-body-secondary mb-0">Здесь появятся кулинары, на которых вы подпишетесь.</p>
        </section>
      </div>
    </div>

    <PublishRecipeForm @published="addPublication" />
  </template>
</template>
