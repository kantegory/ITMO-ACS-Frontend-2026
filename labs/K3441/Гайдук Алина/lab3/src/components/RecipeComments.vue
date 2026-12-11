<script setup>
import { onScopeDispose, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getRecipeComments, postRecipeComment } from '../api/comments.js'
import { useAsyncData } from '../composables/useAsyncData.js'
import { useAuth } from '../composables/useAuth.js'

const props = defineProps({
  recipeId: {
    type: String,
    required: true,
  },
})

const { data: comments, error, loading, reload } = useAsyncData(
  signal => getRecipeComments(props.recipeId, signal),
  () => props.recipeId,
)
const { user } = useAuth()
const controller = new AbortController()
const text = ref('')
const sending = ref(false)
const statusMessage = ref('')
const sendError = ref('')

onScopeDispose(() => controller.abort())

async function sendComment() {
  if (!user.value || sending.value) return

  statusMessage.value = ''
  sendError.value = ''
  const message = text.value.trim()
  if (!message) {
    sendError.value = 'Введите комментарий.'
    return
  }

  sending.value = true
  try {
    const comment = await postRecipeComment(Number(props.recipeId), message, controller.signal)
    if (controller.signal.aborted) return
    text.value = ''
    statusMessage.value = 'Комментарий отправлен.'

    if (comments.value) {
      if (!comments.value.some(existing => existing.id === comment.id)) {
        comments.value = [...comments.value, comment]
      }
    } else {
      await reload()
    }
  } catch {
    if (!controller.signal.aborted && user.value) {
      sendError.value = 'Не удалось отправить комментарий. Попробуйте ещё раз.'
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="surface content-panel mt-4" aria-labelledby="comments-title">
    <h2 id="comments-title" class="h4 mb-3">Комментарии</h2>
    <p v-if="loading" class="text-body-secondary mb-3" role="status">Загрузка комментариев…</p>
    <div v-else-if="error" class="mb-3">
      <p class="mb-2" role="alert">Не удалось загрузить комментарии.</p>
      <button class="btn btn-outline-secondary" type="button" @click="reload">Повторить</button>
    </div>
    <ul v-else-if="comments?.length" class="recipe-comments list-unstyled mb-3">
      <li v-for="comment in comments" :key="comment.id">
        <strong>{{ comment.author }}</strong>
        <p class="mb-0">{{ comment.text }}</p>
      </li>
    </ul>
    <p v-else class="text-body-secondary mb-3" role="status">Пока нет комментариев.</p>
    <form v-if="user" method="post" @submit.prevent="sendComment">
      <label class="form-label" for="comment-text">Ваш комментарий</label>
      <textarea
        id="comment-text"
        v-model="text"
        class="form-control"
        rows="3"
        maxlength="500"
        aria-describedby="comment-hint"
        :readonly="sending"
        required
      ></textarea>
      <p id="comment-hint" class="form-text mb-3">До 500 символов.</p>
      <button class="btn btn-success" type="submit" :disabled="sending">Отправить комментарий</button>
      <p v-if="statusMessage" class="text-success mt-3 mb-0" role="status">{{ statusMessage }}</p>
      <p v-if="sendError" class="text-danger mt-3 mb-0" role="alert">{{ sendError }}</p>
    </form>
    <RouterLink v-else :to="{ name: 'login' }">Войти, чтобы оставить комментарий</RouterLink>
  </section>
</template>

<style scoped>
.recipe-comments li {
  padding: .75rem 0;
  border-top: 1px solid var(--line);
  overflow-wrap: anywhere;
}

.recipe-comments p {
  white-space: pre-wrap;
}
</style>
