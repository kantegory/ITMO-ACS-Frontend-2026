<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { useRecipes } from '../composables/useRecipes.js'
import { useTask } from '../composables/useTask.js'
import AppIcon from './AppIcon.vue'
const props = defineProps({
  kind: { type: String, required: true },
  id: { type: [String, Number], required: true },
  count: { type: Number, default: undefined },
  disabled: Boolean,
})
const { user } = useAuth()
const { has, toggle, socialBusy } = useRecipes()
const { busy, error, run } = useTask()
const router = useRouter(),
  route = useRoute()
const active = computed(() => has(props.kind, props.id))
const label = computed(() =>
  props.kind === 'saved'
    ? active.value
      ? 'Сохранено'
      : 'Сохранить'
    : props.kind === 'likes'
      ? 'Нравится'
      : active.value
        ? 'Вы подписаны'
        : 'Подписаться',
)
function act() {
  if (!user.value)
    return router.push({ path: '/login', query: { next: route.fullPath } })
  run(() => toggle(props.kind, props.id))
}
</script>
<template>
  <span class="action-wrap"
    ><button
      type="button"
      class="action-button"
      :class="{ active }"
      :data-action="kind"
      :data-id="id"
      :aria-pressed="active"
      :disabled="disabled || busy || socialBusy"
      @click="act"
    >
      <AppIcon
        :name="
          kind === 'saved' ? 'bookmark' : kind === 'likes' ? 'heart' : 'user'
        "
      />
      {{ label
      }}<template v-if="count !== undefined"> · {{ count }}</template></button
    ><span v-if="error" class="error-text" role="alert">{{ error }}</span></span
  >
</template>
