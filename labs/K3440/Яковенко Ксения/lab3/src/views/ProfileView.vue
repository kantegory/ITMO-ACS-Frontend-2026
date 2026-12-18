<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { useRecipes } from '../composables/useRecipes.js'
import { useTask } from '../composables/useTask.js'
import RecipeCard from '../components/RecipeCard.vue'
import AuthorCard from '../components/AuthorCard.vue'
import PublishForm from '../components/PublishForm.vue'
const { user, editProfile } = useAuth()
const { recipes, profiles, has, profile, load } = useRecipes()
const { busy, error, run } = useTask()
const route = useRoute(),
  router = useRouter()
const tab = ref('saved'),
  showPublish = ref(route.query.publish === '1'),
  editing = ref(false),
  message = ref('')
const name = ref(user.value?.name || ''),
  bio = ref(profile(user.value?.id)?.bio || '')
const saved = computed(() =>
  recipes.value.filter((item) => has('saved', item.id)),
)
const own = computed(() =>
  recipes.value.filter(
    (item) => String(item.userId) === String(user.value?.id),
  ),
)
const following = computed(() =>
  profiles.value.filter((item) => has('following', item.id)),
)
const displayed = computed(() =>
  tab.value === 'saved' ? saved.value : own.value,
)
function save() {
  run(async () => {
    await editProfile(name.value.trim(), bio.value.trim())
    await load()
    editing.value = false
    message.value = 'Профиль обновлён.'
  })
}
</script>
<template>
  <template v-if="user"
    ><header class="vue-page-header">
      <div>
        <p class="eyebrow">Мой профиль</p>
        <h1>{{ user.name }}</h1>
        <p>{{ profile(user.id)?.bio || 'Расскажите о себе и своей кухне.' }}</p>
      </div>
      <button class="btn btn-outline-dark" @click="showPublish = !showPublish">
        {{ showPublish ? 'Закрыть форму' : 'Добавить рецепт' }}
      </button>
    </header>
    <button
      class="plain-button"
      :aria-expanded="editing"
      @click="editing = !editing"
    >
      Редактировать профиль
    </button>
    <p v-if="message" role="status">{{ message }}</p>
    <form v-if="editing" class="vue-form edit-form" @submit.prevent="save">
      <label
        >Имя<input
          v-model="name"
          class="form-control"
          required
          minlength="2"
          maxlength="60" /></label
      ><label
        >О себе<textarea
          v-model="bio"
          class="form-control"
          maxlength="500"
        ></textarea>
      </label>
      <p v-if="error" class="error-text" role="alert">{{ error }}</p>
      <button class="btn btn-dark" :disabled="busy">Сохранить профиль</button>
    </form>
    <PublishForm
      v-if="showPublish"
      @created="(recipe) => router.push(`/recipes/${recipe.id}`)"
    />
    <nav class="profile-sections" aria-label="Разделы профиля">
      <button :aria-pressed="tab === 'saved'" @click="tab = 'saved'">
        Сохранённые · {{ saved.length }}</button
      ><button :aria-pressed="tab === 'own'" @click="tab = 'own'">
        Публикации · {{ own.length }}</button
      ><button :aria-pressed="tab === 'following'" @click="tab = 'following'">
        Подписки · {{ following.length }}
      </button>
    </nav>
    <template v-if="tab === 'following'"
      ><AuthorCard
        v-for="author in following"
        :key="author.id"
        :author="author"
      />
      <p v-if="!following.length">
        Вы пока ни на кого не подписаны.
        <RouterLink to="/authors">Посмотреть кулинаров</RouterLink>
      </p></template
    ><template v-else
      ><RecipeCard
        v-for="recipe in displayed"
        :key="recipe.id"
        :recipe="recipe"
      />
      <p v-if="!displayed.length">Здесь пока нет рецептов.</p></template
    >
  </template>
</template>
