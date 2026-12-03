<template>
  <div v-if="recipesStore.isAddModalOpen">
    <div
      class="modal fade show d-block"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="addRecipeModalLabel"
      @click.self="close"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title h5 fw-bold d-flex align-items-center gap-2" id="addRecipeModalLabel">
              <svg class="icon text-danger" aria-hidden="true">
                <use xlink:href="#plus-circle" />
              </svg>
              <span>Новый рецепт</span>
            </h3>
            <button
              type="button"
              class="btn-close"
              aria-label="Закрыть модальное окно"
              @click="close"
            ></button>
          </div>

          <form @submit.prevent="submitRecipe">
            <div class="modal-body">
              <div v-if="errorMsg" class="alert alert-danger py-2 small" role="alert">
                {{ errorMsg }}
              </div>

              <div class="mb-3">
                <label for="new-recipe-title" class="form-label">
                  Название блюда <span class="text-danger" aria-hidden="true">*</span>
                </label>
                <input
                  id="new-recipe-title"
                  v-model.trim="form.title"
                  type="text"
                  class="form-control"
                  required
                  placeholder="Например, Сливочная уха по-фински"
                  aria-required="true"
                />
              </div>

              <div class="row g-2 mb-3">
                <div class="col-md-6">
                  <label for="new-recipe-category" class="form-label">Категория</label>
                  <select id="new-recipe-category" v-model="form.category" class="form-select">
                    <option value="breakfast">Завтрак</option>
                    <option value="lunch">Обед</option>
                    <option value="dinner">Ужин</option>
                    <option value="dessert">Десерт</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="new-recipe-difficulty" class="form-label">Сложность</label>
                  <select id="new-recipe-difficulty" v-model="form.difficulty" class="form-select">
                    <option value="easy">Просто</option>
                    <option value="medium">Средне</option>
                    <option value="hard">Сложно</option>
                  </select>
                </div>
              </div>

              <div class="mb-3">
                <label for="new-recipe-time" class="form-label">Время приготовления</label>
                <input
                  id="new-recipe-time"
                  v-model.trim="form.time"
                  type="text"
                  class="form-control"
                  placeholder="например, 45 мин"
                />
              </div>

              <div class="mb-3">
                <label for="new-recipe-desc" class="form-label">Краткое описание</label>
                <textarea
                  id="new-recipe-desc"
                  v-model.trim="form.desc"
                  class="form-control"
                  rows="3"
                  placeholder="Опишите особенности блюда, вкус и подачу..."
                ></textarea>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="close">Отмена</button>
              <button type="submit" class="btn btn-danger" :disabled="submitting">
                {{ submitting ? 'Публикация...' : 'Опубликовать рецепт' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useRecipesStore } from '@/stores/recipes'

const router = useRouter()
const authStore = useAuthStore()
const recipesStore = useRecipesStore()

const submitting = ref(false)
const errorMsg = ref('')

const form = reactive({
  title: '',
  category: 'dinner',
  difficulty: 'medium',
  time: '30 мин',
  desc: ''
})

function resetForm() {
  form.title = ''
  form.category = 'dinner'
  form.difficulty = 'medium'
  form.time = '30 мин'
  form.desc = ''
  errorMsg.value = ''
}

function close() {
  resetForm()
  recipesStore.closeAddModal()
}

async function submitRecipe() {
  if (!authStore.isAuthenticated) {
    close()
    router.push({ name: 'login' })
    return
  }
  if (!form.title) return

  submitting.value = true
  errorMsg.value = ''
  try {
    const user = authStore.user
    await recipesStore.createRecipe({
      title: form.title,
      category: form.category,
      difficulty: form.difficulty,
      time: form.time || '30 мин',
      desc: form.desc || 'Вкусное домашнее блюдо',
      author: user?.name || user?.username || user?.email || 'Кулинар',
      userId: user?.id || null,
      image: 'images/чизкейк.png',
      likes: 0
    })
    close()
  } catch (err) {
    errorMsg.value = 'Не удалось опубликовать рецепт. Проверьте подключение к серверу.'
    console.error(err)
  } finally {
    submitting.value = false
  }
}

function onKeyDown(e) {
  if (e.key === 'Escape' && recipesStore.isAddModalOpen) {
    close()
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
</script>
