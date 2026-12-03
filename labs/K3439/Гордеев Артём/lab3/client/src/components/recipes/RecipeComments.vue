<template>
  <section aria-labelledby="comments-heading" class="border-top pt-4 mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 id="comments-heading" class="h5 fw-bold mb-0">Комментарии кулинаров</h2>
      <span class="badge bg-danger rounded-pill">{{ comments.length }}</span>
    </div>

    <form class="mb-4" aria-label="Форма отправки комментария" @submit.prevent="submitComment">
      <div class="mb-2">
        <label for="comment-text" class="form-label visually-hidden">Ваш комментарий</label>
        <textarea
          id="comment-text"
          v-model.trim="commentText"
          class="form-control"
          rows="3"
          placeholder="Поделитесь своими впечатлениями или советом по приготовлению..."
          required
        ></textarea>
      </div>
      <button type="submit" class="btn btn-danger btn-sm">Отправить комментарий</button>
    </form>

    <div>
      <div
        v-for="comment in comments"
        :key="comment.id"
        class="card mb-3 border-0 bg-light p-3 rounded-3"
      >
        <div class="card-body p-0">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <h3 class="h6 card-subtitle fw-bold mb-0 d-flex align-items-center gap-1">
              <svg class="icon text-danger" aria-hidden="true">
                <use xlink:href="#person-circle" />
              </svg>
              <span>{{ comment.author }}</span>
            </h3>
            <small class="text-muted">{{ comment.time }}</small>
          </div>
          <p class="card-text mb-0 mt-2">{{ comment.text }}</p>
        </div>
      </div>

      <p v-if="!comments.length" class="text-muted small">
        Пока нет комментариев. Будьте первым!
      </p>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRecipesStore } from '@/stores/recipes'

const props = defineProps({
  recipeId: {
    type: [Number, String],
    required: true
  }
})

const authStore = useAuthStore()
const recipesStore = useRecipesStore()
const commentText = ref('')

const comments = computed(() => recipesStore.getComments(props.recipeId))

function submitComment() {
  if (!commentText.value) return
  const authorName = authStore.user?.name || authStore.user?.email || 'Гость'
  recipesStore.addComment(props.recipeId, authorName, commentText.value)
  commentText.value = ''
}
</script>
