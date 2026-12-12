<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { useAction } from '../composables/useAction.js'
import { DIFFICULTIES, PHOTOS, TYPES, validateRecipe } from '../validation.js'

const router = useRouter()
const labels = ['Паста', 'Рататуй', 'Яблочный пирог', 'Салат', 'Курица', 'Блинчики']
const form = reactive({
  title: '',
  description: '',
  type: '',
  difficulty: '',
  minutes: '',
  servings: 2,
  ingredients: '',
  steps: '',
  image: 'photos/' + PHOTOS[0] + '.jpg',
  video: '',
})
const { error, pending, run } = useAction()

function lines(text) {
  return text.split('\n').map(line => line.trim()).filter(Boolean)
}

function publish() {
  return run(async () => {
    const ingredients = lines(form.ingredients).map(line => {
      const [name, ...amount] = line.split('|')
      return { name, amount: amount.join('|') }
    })
    const body = validateRecipe({ ...form, ingredients, steps: lines(form.steps) })
    const recipe = await api('/recipes', { method: 'POST', body })
    await router.push({ name: 'recipe', params: { id: recipe.id } })
  })
}
</script>

<template>
  <h1>Добавить рецепт</h1>
  <form class="edit-form" @submit.prevent="publish">
    <label class="form-label" for="recipe-title">Название</label>
    <input id="recipe-title" v-model="form.title" class="form-control mb-3" minlength="3" maxlength="100" required>
    <label class="form-label" for="recipe-description">Описание</label>
    <textarea id="recipe-description" v-model="form.description" class="form-control mb-3" rows="3" minlength="10" maxlength="500" required></textarea>
    <div class="row g-2 mb-3">
      <div class="col-sm-6">
        <label for="recipe-type" class="form-label">Тип блюда</label>
        <select id="recipe-type" v-model="form.type" class="form-select" required>
          <option value="">Выберите тип</option>
          <option v-for="type in TYPES" :key="type">{{ type }}</option>
        </select>
      </div>
      <div class="col-sm-6">
        <label for="recipe-difficulty" class="form-label">Сложность</label>
        <select id="recipe-difficulty" v-model="form.difficulty" class="form-select" required>
          <option value="">Выберите сложность</option>
          <option v-for="difficulty in DIFFICULTIES" :key="difficulty">{{ difficulty }}</option>
        </select>
      </div>
      <div class="col-sm-6">
        <label for="recipe-minutes" class="form-label">Время, минут</label>
        <input id="recipe-minutes" v-model="form.minutes" class="form-control" type="number" min="1" max="1440" required>
      </div>
      <div class="col-sm-6">
        <label for="recipe-servings" class="form-label">Порций</label>
        <input id="recipe-servings" v-model="form.servings" class="form-control" type="number" min="1" max="30" required>
      </div>
    </div>
    <label for="recipe-ingredients" class="form-label">Ингредиенты</label>
    <p id="ingredients-help" class="small mb-1">Формат строки: название | количество.</p>
    <textarea id="recipe-ingredients" v-model="form.ingredients" class="form-control mb-3"
      rows="5" maxlength="5000" required aria-describedby="ingredients-help"></textarea>
    <label for="recipe-steps" class="form-label">Шаги приготовления</label>
    <p id="steps-help" class="small mb-1">Один шаг на строку.</p>
    <textarea id="recipe-steps" v-model="form.steps" class="form-control mb-3"
      rows="5" maxlength="20000" required aria-describedby="steps-help"></textarea>
    <label for="recipe-photo" class="form-label">Фото</label>
    <select id="recipe-photo" v-model="form.image" class="form-select mb-3">
      <option v-for="(photo, index) in PHOTOS" :key="photo" :value="'photos/' + photo + '.jpg'">{{ labels[index] }}</option>
    </select>
    <label for="recipe-video" class="form-label">ID видео YouTube (необязательно)</label>
    <input id="recipe-video" v-model.trim="form.video" class="form-control mb-2" maxlength="11" aria-describedby="video-help">
    <p id="video-help" class="small">11 символов после v= в ссылке YouTube.</p>
    <p class="form-error" role="alert">{{ error }}</p>
    <button class="btn btn-secondary btn-sm" type="submit" :disabled="pending">Опубликовать рецепт</button>
  </form>
</template>
