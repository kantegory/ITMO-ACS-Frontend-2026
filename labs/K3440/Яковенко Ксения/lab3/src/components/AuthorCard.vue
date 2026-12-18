<script setup>
import { useRecipes } from '../composables/useRecipes.js'
import { useAuth } from '../composables/useAuth.js'
import ActionButton from './ActionButton.vue'
defineProps({ author: { type: Object, required: true } })
const { count } = useRecipes()
const { user } = useAuth()
</script>
<template>
  <article class="vue-author-card">
    <h2>
      <RouterLink :to="`/authors/${author.id}`">{{ author.name }}</RouterLink>
    </h2>
    <p>@{{ author.handle }}</p>
    <p>{{ author.bio }}</p>
    <p>
      {{ (author.followers || 0) + count('following', author.id) }} подписчиков
    </p>
    <ActionButton
      v-if="String(user?.id) !== String(author.id)"
      kind="following"
      :id="author.id"
    />
  </article>
</template>
