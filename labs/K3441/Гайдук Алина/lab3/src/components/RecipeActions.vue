<script setup>
import { computed, onScopeDispose, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { addRelation, getRecipeActions, removeRelation } from '../api/relations.js'
import { useAsyncData } from '../composables/useAsyncData.js'
import { useAuth } from '../composables/useAuth.js'

const props = defineProps({
  recipeId: {
    type: Number,
    required: true,
  },
  authorId: Number,
})

const { user } = useAuth()
const { data: records, error, reload } = useAsyncData(
  signal => getRecipeActions(props.recipeId, props.authorId, user.value?.id, signal),
  () => user.value?.id,
)
const controller = new AbortController()
const writing = ref(false)
const message = ref('')
const actionError = ref('')
const canFollow = computed(() => Boolean(props.authorId && props.authorId !== user.value?.id))
const likeCount = computed(() => records.value?.likes.length)
const liked = computed(() => Boolean(ownRecord('likes')))
const saved = computed(() => Boolean(ownRecord('saved')))
const following = computed(() => Boolean(ownRecord('follows')))

onScopeDispose(() => controller.abort())

function ownRecord(resource) {
  return records.value?.[resource].find(record => record.userId === user.value?.id)
}

async function toggle(resource) {
  const userId = user.value?.id
  const snapshot = records.value
  if (!userId || !snapshot || writing.value) return

  const previous = ownRecord(resource)
  writing.value = true
  message.value = ''
  actionError.value = ''

  try {
    let updated
    if (previous) {
      await removeRelation(resource, previous.id, controller.signal)
      updated = snapshot[resource].filter(record => record.id !== previous.id)
    } else {
      const target = resource === 'follows' ? { authorId: props.authorId } : { recipeId: props.recipeId }
      const created = await addRelation(resource, target, controller.signal)
      updated = [...snapshot[resource], created]
    }

    if (controller.signal.aborted || records.value !== snapshot) return
    records.value = { ...snapshot, [resource]: updated }
    if (resource === 'saved') {
      message.value = previous ? 'Рецепт удалён из сохранённых.' : 'Рецепт сохранён.'
    }
  } catch {
    if (controller.signal.aborted || user.value?.id !== userId) return
    await reload()
    if (!controller.signal.aborted && user.value?.id === userId) {
      actionError.value = 'Не удалось выполнить действие. Попробуйте ещё раз.'
    }
  } finally {
    writing.value = false
  }
}
</script>

<template>
  <div v-if="user" class="d-flex flex-wrap align-items-center gap-2" role="group" aria-label="Действия с рецептом">
    <button class="btn btn-success" type="button" :disabled="!records || writing" @click="toggle('saved')">
      {{ saved ? 'Убрать из сохранённых' : 'Сохранить' }}
    </button>
    <button
      class="btn btn-outline-success"
      type="button"
      :class="{ active: liked }"
      :aria-pressed="liked"
      :aria-describedby="likeCount !== undefined ? 'recipe-like-count' : undefined"
      :disabled="!records || writing"
      @click="toggle('likes')"
    >
      Нравится
    </button>
    <span v-if="likeCount !== undefined" id="recipe-like-count" class="text-body-secondary small">
      <span class="visually-hidden">Отметок «Нравится»: </span>{{ likeCount }}
    </span>
    <button
      v-if="canFollow"
      class="btn btn-outline-success"
      type="button"
      :disabled="!records || writing"
      @click="toggle('follows')"
    >
      {{ following ? 'Отписаться' : 'Подписаться' }}
    </button>
  </div>
  <div v-else class="d-flex flex-wrap gap-2" role="group" aria-label="Действия с рецептом">
    <span id="recipe-guest-hint" class="visually-hidden">Откроется страница входа.</span>
    <RouterLink class="btn btn-success" :to="{ name: 'login' }" aria-describedby="recipe-guest-hint">
      Сохранить
    </RouterLink>
    <RouterLink class="btn btn-outline-success" :to="{ name: 'login' }" aria-describedby="recipe-guest-hint">
      Нравится<span v-if="likeCount !== undefined"> · {{ likeCount }}</span>
    </RouterLink>
    <RouterLink v-if="canFollow" class="btn btn-outline-success" :to="{ name: 'login' }" aria-describedby="recipe-guest-hint">
      Подписаться
    </RouterLink>
  </div>

  <p v-if="message" class="visually-hidden" role="status">{{ message }}</p>
  <p v-if="user && actionError" class="text-danger mt-2 mb-0" role="alert">{{ actionError }}</p>
  <div v-if="error" class="mt-2">
    <p class="text-danger mb-2" role="alert">Не удалось загрузить действия с рецептом.</p>
    <button class="btn btn-outline-secondary" type="button" @click="reload">Повторить</button>
  </div>
</template>
