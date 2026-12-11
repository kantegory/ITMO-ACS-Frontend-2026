<script setup>
import { onScopeDispose, ref } from 'vue'
import { publishRecipe } from '../api/recipes.js'
import { difficulties, dishTypes } from '../recipe-fields.js'

const emit = defineEmits(['published'])
const controller = new AbortController()
const submitting = ref(false)
const statusMessage = ref('')
const errorMessage = ref('')

onScopeDispose(() => controller.abort())

function textLines(text) {
  return text.split('\n').map(line => line.trim()).filter(Boolean)
}

async function submit(event) {
  if (submitting.value) return

  const form = event.currentTarget
  const fields = new FormData(form)
  const recipe = {
    title: fields.get('title').trim(),
    type: fields.get('type'),
    difficulty: fields.get('difficulty'),
    minutes: Number(fields.get('minutes')),
    ingredients: textLines(fields.get('ingredients')).map(line => {
      const [name, ...amount] = line.split(/\s*[—–]\s*|\s+-\s+/)
      return { name, amount: amount.join(' — ') }
    }),
    steps: textLines(fields.get('steps')),
  }
  const photo = fields.get('photo').trim()
  const video = fields.get('video').trim()
  if (photo) recipe.photo = { url: photo, alt: fields.get('photoAlt').trim() }
  if (video) recipe.video = { source: video }

  submitting.value = true
  statusMessage.value = ''
  errorMessage.value = ''

  try {
    const published = await publishRecipe(recipe, controller.signal)
    if (controller.signal.aborted) return
    form.reset()
    statusMessage.value = 'Рецепт опубликован.'
    emit('published', published)
  } catch (error) {
    if (controller.signal.aborted) return
    errorMessage.value = error.response?.status === 400 && typeof error.response.data === 'string'
      ? error.response.data
      : 'Не удалось опубликовать рецепт. Попробуйте ещё раз.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="surface content-panel mt-4" aria-labelledby="publish-title">
    <h2 id="publish-title" class="h4 mb-3">Опубликовать рецепт</h2>
    <form method="post" aria-labelledby="publish-title" @submit.prevent="submit">
      <fieldset :disabled="submitting">
        <div class="row g-3">
          <div class="col-12">
            <label class="form-label" for="publish-name">Название</label>
            <input id="publish-name" class="form-control" name="title" maxlength="120" required>
          </div>
          <div class="col-md-5">
            <label class="form-label" for="publish-type">Тип блюда</label>
            <select id="publish-type" class="form-select" name="type" required>
              <option value="">Выберите тип</option>
              <option v-for="name in dishTypes" :key="name" :value="name">{{ name }}</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label" for="publish-difficulty">Сложность</label>
            <select id="publish-difficulty" class="form-select" name="difficulty" required>
              <option value="">Выберите сложность</option>
              <option v-for="name in difficulties" :key="name" :value="name">{{ name }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label" for="publish-minutes">Время, мин</label>
            <input id="publish-minutes" class="form-control" name="minutes" type="number" min="1" step="1" required>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="publish-ingredients">Ингредиенты на 2 порции</label>
            <textarea
              id="publish-ingredients"
              class="form-control"
              name="ingredients"
              rows="4"
              maxlength="3000"
              aria-describedby="publish-ingredients-hint"
              required
            ></textarea>
            <div id="publish-ingredients-hint" class="form-text">По одному в строке, например «Мука — 100 г».</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="publish-steps">Шаги приготовления</label>
            <textarea
              id="publish-steps"
              class="form-control"
              name="steps"
              rows="4"
              maxlength="6000"
              aria-describedby="publish-steps-hint"
              required
            ></textarea>
            <div id="publish-steps-hint" class="form-text">Каждый шаг с новой строки.</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="publish-photo">Ссылка на фото (необязательно)</label>
            <input id="publish-photo" class="form-control" name="photo" type="url">
            <div class="mt-3">
              <label class="form-label" for="publish-photo-alt">Описание фото (необязательно)</label>
              <input
                id="publish-photo-alt"
                class="form-control"
                name="photoAlt"
                maxlength="200"
                aria-describedby="publish-photo-alt-hint"
              >
              <div id="publish-photo-alt-hint" class="form-text">Если добавили фото, коротко опишите, что на нём видно.</div>
            </div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="publish-video">Ссылка на видео (необязательно)</label>
            <input id="publish-video" class="form-control" name="video" type="url">
          </div>
          <div class="col-12">
            <button class="btn btn-success" type="submit">Опубликовать рецепт</button>
          </div>
        </div>
      </fieldset>
    </form>

    <p v-if="statusMessage" class="text-success mt-3 mb-0" role="status">{{ statusMessage }}</p>
    <p v-if="errorMessage" class="text-danger mt-3 mb-0" role="alert">{{ errorMessage }}</p>
  </section>
</template>
