<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useRecipes } from '../composables/useRecipes.js'
import { useAuth } from '../composables/useAuth.js'
import { useTask } from '../composables/useTask.js'
import { difficulties, types } from '../lib/recipes.js'
import ActionButton from '../components/ActionButton.vue'
const route = useRoute()
const { recipe, profile, ingredients, comments, count, addComment } =
  useRecipes()
const { user } = useAuth(),
  { busy, error, run } = useTask()
const item = computed(() => recipe(route.params.id))
const discussion = computed(() =>
  comments.value
    .filter((comment) => String(comment.recipeId) === String(item.value?.id))
    .slice()
    .reverse(),
)
const text = ref('')
const localVideo = computed(() =>
  item.value?.image && Number(item.value.id) <= 4
    ? `/assets/video/recipe-${item.value.id}.mp4`
    : '',
)
const validVideoId = computed(() =>
  /^[\w-]{11}$/.test(item.value?.videoId || '') ? item.value.videoId : '',
)
function submit() {
  run(async () => {
    if (!text.value.trim()) throw new Error('Напишите комментарий.')
    await addComment(item.value.id, text.value.trim())
    text.value = ''
  })
}
</script>
<template>
  <template v-if="item"
    ><RouterLink to="/">← Все рецепты</RouterLink>
    <header class="recipe-heading">
      <p class="eyebrow">{{ types[item.type] }}</p>
      <h1>{{ item.title }}</h1>
      <p>{{ item.description }}</p>
      <p>
        {{ item.minutes }} минут · {{ difficulties[item.difficulty] }} · Порций:
        {{ item.servings }} ·
        <RouterLink :to="`/authors/${item.authorId}`">{{
          profile(item.authorId)?.name || 'Кулинар'
        }}</RouterLink>
      </p>
      <div class="action-row">
        <ActionButton kind="saved" :id="item.id" /><ActionButton
          kind="likes"
          :id="item.id"
          :count="(item.likes || 0) + count('likes', item.id)"
        />
      </div>
    </header>
    <img
      v-if="item.photoData || item.image"
      class="recipe-hero"
      :src="item.photoData || `/assets/images/${item.image}`"
      :alt="item.title"
    />
    <div class="recipe-columns">
      <section>
        <h2>Ингредиенты</h2>
        <ul class="ingredient-list">
          <li v-for="(id, index) in item.ingredients" :key="id">
            <label
              ><input type="checkbox" />
              {{
                ingredients.find((product) => product.id === id)?.name || id
              }}
              — {{ item.amounts[index] }}</label
            >
          </li>
        </ul>
      </section>
      <section>
        <h2>Как приготовить</h2>
        <ol class="recipe-steps">
          <li v-for="(step, index) in item.steps" :key="index">
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </li>
        </ol>
        <p v-if="item.note"><strong>Совет:</strong> {{ item.note }}</p>
      </section>
    </div>
    <section v-if="localVideo || validVideoId" class="video-section">
      <h2>Видео к рецепту</h2>
      <video
        v-if="localVideo"
        controls
        preload="metadata"
        :poster="`/assets/images/${item.image}`"
        :aria-label="`Видео: ${item.title}`"
      >
        <source :src="localVideo" type="video/mp4" />
        <track
          kind="captions"
          srclang="ru"
          label="Русские субтитры"
          :src="localVideo.replace('.mp4', '.vtt')"
          default
        /></video
      ><iframe
        v-else
        :src="`https://www.youtube-nocookie.com/embed/${validVideoId}`"
        :title="`Видео: ${item.title}`"
        loading="lazy"
        allowfullscreen
      ></iframe>
      <p v-if="localVideo" class="muted-text small">
        Краткая видеоинструкция; полные шаги приведены выше.
      </p>
    </section>
    <section class="comments-section">
      <h2>Комментарии · {{ discussion.length }}</h2>
      <form v-if="user" class="vue-form" @submit.prevent="submit">
        <label
          >Ваш комментарий<textarea
            v-model="text"
            class="form-control"
            required
            maxlength="2000"
          ></textarea>
        </label>
        <p v-if="error" class="error-text" role="alert">{{ error }}</p>
        <button class="btn btn-dark" :disabled="busy">Отправить</button>
      </form>
      <p v-else>
        <RouterLink :to="{ path: '/login', query: { next: route.fullPath } }"
          >Войдите</RouterLink
        >, чтобы оставить комментарий.
      </p>
      <article
        v-for="comment in discussion"
        :key="comment.id"
        class="comment-item"
      >
        <strong>{{ comment.name }}</strong
        ><time :datetime="comment.date">{{
          new Date(comment.date).toLocaleDateString('ru-RU')
        }}</time>
        <p>{{ comment.text }}</p>
      </article>
      <p v-if="!discussion.length">Здесь пока тихо. Будьте первыми!</p>
    </section> </template
  ><template v-else
    ><h1>Рецепт не найден</h1>
    <RouterLink to="/">Вернуться в каталог</RouterLink></template
  >
</template>
