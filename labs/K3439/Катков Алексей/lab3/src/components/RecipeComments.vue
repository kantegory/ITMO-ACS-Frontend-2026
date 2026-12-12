<script setup>
import { computed } from 'vue'
import { same } from '../validation.js'

const props = defineProps({
  comments: { type: Array, required: true },
  authors: { type: Array, required: true },
  user: Object,
  login: { type: Object, required: true },
  pending: Boolean,
})
const draft = defineModel({ type: String, required: true })
defineEmits(['add', 'remove'])

const names = computed(() => new Map(props.authors.map(author => [String(author.id), author.name])))
const date = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <section class="section" aria-labelledby="comments-title">
    <h2 id="comments-title">Комментарии ({{ comments.length }})</h2>
    <p v-if="!comments.length">Комментариев нет.</p>
    <article v-for="comment in comments" :key="comment.id" class="comment">
      <div class="small">
        <RouterLink :to="{ name: 'author', params: { id: comment.userId } }">
          {{ names.get(String(comment.userId)) || 'Автор' }}
        </RouterLink>
        <time :datetime="comment.createdAt">{{ date.format(new Date(comment.createdAt)) }}</time>
      </div>
      <p class="mb-1">{{ comment.text }}</p>
      <button v-if="same(comment.userId, user?.id)" class="btn btn-sm btn-outline-secondary"
        type="button" :disabled="pending" @click="$emit('remove', comment.id)">Удалить комментарий</button>
    </article>
    <form v-if="user" class="short-form mt-3" @submit.prevent="$emit('add')">
      <label for="comment-text" class="form-label">Ваш комментарий</label>
      <textarea id="comment-text" v-model="draft" class="form-control mb-2" maxlength="1000" rows="3" required></textarea>
      <button class="btn btn-secondary btn-sm" type="submit" :disabled="pending">Отправить комментарий</button>
    </form>
    <p v-else><RouterLink :to="login">Войдите</RouterLink>, чтобы оставить комментарий.</p>
  </section>
</template>
