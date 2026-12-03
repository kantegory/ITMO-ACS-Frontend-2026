<template>
  <base-layout>
    <div class="container">
      <section class="card profile-card mb-4 shadow-sm" aria-labelledby="profile-name">
        <div class="profile-cover"></div>
        <div class="card-body px-4 pb-4 pt-0">
          <div class="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div class="d-flex flex-column flex-md-row align-items-center gap-3">
              <div class="profile-avatar-wrapper text-center">
                <img src="/images/аватар.png" alt="Аватар пользователя" class="profile-avatar" />
              </div>
              <div class="text-center text-md-start pt-md-2">
                <div class="d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                  <h1 id="profile-name" class="h3 fw-bold mb-0">{{ displayName }}</h1>
                  <span class="badge bg-danger-subtle text-danger rounded-pill px-2 py-1 small">
                    Шеф
                  </span>
                </div>
                <p class="text-muted mb-2 small">
                  <span>@{{ displayHandle }}</span> &bull;
                  <span>{{ authStore.user?.email }}</span> &bull;
                  <span>{{ authStore.user?.bio || 'Кулинарный энтузиаст' }}</span>
                </p>
                <div class="d-flex justify-content-center justify-content-md-start gap-3 small text-secondary">
                  <span><strong>{{ myRecipes.length }}</strong> рецептов</span>
                  <span><strong>{{ recipesStore.bookmarkedRecipes.length }}</strong> в закладках</span>
                  <span><strong>120</strong> подписчиков</span>
                  <span><strong>{{ recipesStore.subscribedAuthors.length }}</strong> подписок</span>
                </div>
              </div>
            </div>

            <div class="d-flex gap-2 pt-2 pt-md-0">
              <button
                type="button"
                class="btn btn-danger btn-sm px-3 d-flex align-items-center gap-1"
                @click="recipesStore.openAddModal()"
              >
                <svg class="icon" aria-hidden="true">
                  <use xlink:href="#plus" />
                </svg>
                <span>Новый рецепт</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Разделы личного кабинета">
        <ul class="nav nav-pills mb-4 p-2 rounded-3 shadow-sm" role="tablist">
          <li class="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              :class="['nav-link d-flex align-items-center gap-2', { active: activeTab === 'my' }]"
              :aria-selected="activeTab === 'my'"
              @click="activeTab = 'my'"
            >
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#journal" />
              </svg>
              <span>Мои рецепты ({{ myRecipes.length }})</span>
            </button>
          </li>

          <li class="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              :class="['nav-link d-flex align-items-center gap-2', { active: activeTab === 'saved' }]"
              :aria-selected="activeTab === 'saved'"
              @click="activeTab = 'saved'"
            >
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#bookmark" />
              </svg>
              <span>Сохраненные ({{ recipesStore.bookmarkedRecipes.length }})</span>
            </button>
          </li>

          <li class="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              :class="['nav-link d-flex align-items-center gap-2', { active: activeTab === 'following' }]"
              :aria-selected="activeTab === 'following'"
              @click="activeTab = 'following'"
            >
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#person" />
              </svg>
              <span>Подписки ({{ recipesStore.subscribedAuthors.length }})</span>
            </button>
          </li>
        </ul>
      </nav>

      <section v-if="activeTab === 'my'" aria-label="Мои рецепты">
        <div v-if="recipesStore.loading" class="text-center py-5">
          <div class="spinner-border text-danger" role="status">
            <span class="visually-hidden">Загрузка рецептов...</span>
          </div>
        </div>

        <div v-else-if="myRecipes.length" class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          <recipe-card
            v-for="recipe in myRecipes"
            :key="recipe.id"
            :recipe="recipe"
            :deletable="true"
            @delete="handleDelete"
          />
        </div>

        <div v-else class="text-center py-4 text-muted">
          <p>У вас пока нет опубликованных рецептов.</p>
          <button
            type="button"
            class="btn btn-outline-danger btn-sm"
            @click="recipesStore.openAddModal()"
          >
            <svg class="icon me-1" aria-hidden="true">
              <use xlink:href="#plus" />
            </svg>
            Создать первый рецепт
          </button>
        </div>
      </section>

      <section v-else-if="activeTab === 'saved'" aria-label="Сохраненные рецепты">
        <div
          v-if="recipesStore.bookmarkedRecipes.length"
          class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4"
        >
          <recipe-card
            v-for="recipe in recipesStore.bookmarkedRecipes"
            :key="recipe.id"
            :recipe="recipe"
          />
        </div>
        <p v-else class="text-center py-4 text-muted">
          У вас пока нет сохраненных рецептов.
        </p>
      </section>

      <section v-else aria-label="Подписки на кулинаров">
        <div v-if="recipesStore.subscribedAuthors.length" class="row row-cols-1 row-cols-md-2 g-3">
          <div v-for="author in recipesStore.subscribedAuthors" :key="author" class="col">
            <div class="card p-3 shadow-sm border-0 d-flex flex-row align-items-center justify-content-between">
              <div class="d-flex align-items-center gap-3">
                <div class="rounded-circle bg-danger-subtle text-danger p-2">
                  <svg class="icon-lg" aria-hidden="true">
                    <use xlink:href="#person" />
                  </svg>
                </div>
                <div>
                  <h2 class="h6 fw-bold mb-0">{{ author }}</h2>
                  <small class="text-muted">Автор кулинарного блога</small>
                </div>
              </div>
              <button
                type="button"
                class="btn btn-outline-danger btn-sm"
                @click="recipesStore.toggleSubscribe(author)"
              >
                Отписаться
              </button>
            </div>
          </div>
        </div>
        <p v-else class="text-center py-4 text-muted">
          Вы пока не подписаны ни на одного кулинара.
        </p>
      </section>
    </div>
  </base-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseLayout from '@/layouts/BaseLayout.vue'
import RecipeCard from '@/components/recipes/RecipeCard.vue'
import { useAuthStore } from '@/stores/auth'
import { useRecipesStore } from '@/stores/recipes'

const authStore = useAuthStore()
const recipesStore = useRecipesStore()
const activeTab = ref('my')

const displayName = computed(
  () => authStore.user?.name || authStore.user?.username || authStore.user?.email || 'Кулинар'
)

const displayHandle = computed(
  () => authStore.user?.username || authStore.user?.email?.split('@')[0] || 'chef'
)

const myRecipes = computed(() => {
  const user = authStore.user
  if (!user) return []
  return recipesStore.recipes.filter(
    (r) =>
      (r.userId && Number(r.userId) === Number(user.id)) ||
      (r.author && user.name && r.author.toLowerCase() === user.name.toLowerCase()) ||
      (r.author && user.username && r.author.toLowerCase() === user.username.toLowerCase())
  )
})

async function handleDelete(id) {
  try {
    await recipesStore.deleteRecipe(id)
  } catch (err) {
    console.error('Ошибка удаления рецепта:', err)
  }
}

onMounted(() => {
  if (!recipesStore.recipes.length) {
    recipesStore.loadRecipes().catch(console.error)
  }
})
</script>
