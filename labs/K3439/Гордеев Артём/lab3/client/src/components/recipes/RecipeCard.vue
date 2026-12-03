<template>
  <article class="col recipe-item" :aria-label="recipe.title">
    <div class="card h-100 recipe-card shadow-sm">
      <img
        :src="resolveImageUrl(recipe.image)"
        class="card-img-top recipe-card-img"
        :alt="`Фото блюда: ${recipe.title}`"
      />
      <div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span :class="['badge recipe-badge', getCategoryBadgeClass(recipe.category)]">
            {{ getCategoryLabel(recipe.category) }}
          </span>
          <span class="badge bg-secondary-subtle text-secondary recipe-badge d-flex align-items-center gap-1">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#clock" />
            </svg>
            <span>{{ recipe.time || '30 мин' }}</span>
          </span>
          <span
            v-if="!deletable"
            :class="['badge recipe-badge', getDifficultyBadgeClass(recipe.difficulty)]"
          >
            {{ getDifficultyLabel(recipe.difficulty) }}
          </span>
        </div>

        <h3 class="card-title h5 fw-bold">
          <router-link
            :to="{ name: 'recipe', params: { id: recipe.id } }"
            class="text-decoration-none"
          >
            {{ recipe.title }}
          </router-link>
        </h3>

        <p class="card-text text-muted flex-grow-1 small">
          {{ recipe.desc }}
        </p>

        <div class="d-flex justify-content-between align-items-center border-top pt-2 mt-2">
          <small v-if="!deletable" class="text-muted d-flex align-items-center gap-1">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#person" />
            </svg>
            <span>{{ recipe.author || 'Шеф' }}</span>
          </small>
          <small v-else class="text-muted">{{ recipe.likes || 0 }} оценок</small>

          <button
            v-if="deletable"
            type="button"
            class="btn btn-sm btn-outline-danger"
            title="Удалить"
            @click="$emit('delete', recipe.id)"
          >
            Удалить
          </button>

          <div v-else class="d-flex align-items-center">
            <button
              type="button"
              :class="['btn-action btn-like me-1', { liked }]"
              title="Нравится"
              :aria-label="`Нравится рецепт ${recipe.title}`"
              @click="recipesStore.toggleLike(recipe.id)"
            >
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="liked ? '#heart-fill' : '#heart'" />
              </svg>
              <span class="like-count">{{ recipe.likes || 0 }}</span>
            </button>
            <button
              type="button"
              :class="['btn-action btn-bookmark', { bookmarked }]"
              title="В закладки"
              :aria-label="`Сохранить в закладки рецепт ${recipe.title}`"
              @click="recipesStore.toggleBookmark(recipe.id)"
            >
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="bookmarked ? '#bookmark-fill' : '#bookmark'" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRecipesStore } from '@/stores/recipes'
import { useRecipeMeta } from '@/composables/useRecipeMeta'

const props = defineProps({
  recipe: {
    type: Object,
    required: true
  },
  deletable: {
    type: Boolean,
    default: false
  }
})

defineEmits(['delete'])

const recipesStore = useRecipesStore()
const {
  getCategoryLabel,
  getCategoryBadgeClass,
  getDifficultyLabel,
  getDifficultyBadgeClass,
  resolveImageUrl
} = useRecipeMeta()

const liked = computed(() => recipesStore.isLiked(props.recipe.id))
const bookmarked = computed(() => recipesStore.isBookmarked(props.recipe.id))
</script>
