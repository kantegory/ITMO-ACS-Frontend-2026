<script setup>
import { reactive, ref } from 'vue'
import IngredientPicker from './IngredientPicker.vue'
import { useRecipes } from '../composables/useRecipes.js'
import { useTask } from '../composables/useTask.js'
import { types, difficulties, youtubeId, readPhoto } from '../lib/recipes.js'
const emit = defineEmits(['created'])
const { ingredients, publish } = useRecipes()
const { busy, error, run } = useTask()
const fields = reactive({
  title: '',
  description: '',
  type: 'main',
  difficulty: 'easy',
  minutes: 30,
  servings: 2,
  note: '',
})
const selected = ref([]),
  amounts = reactive({}),
  steps = ref(''),
  video = ref(''),
  photo = ref(null)
function submit() {
  run(async () => {
    const lines = steps.value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!selected.value.length)
      throw new Error('Выберите хотя бы один ингредиент.')
    if (lines.length < 2)
      throw new Error('Добавьте хотя бы два шага, каждый с новой строки.')
    if (selected.value.some((id) => !amounts[id]?.trim()))
      throw new Error('Укажите количество каждого ингредиента.')
    const data = await publish({
      ...fields,
      title: fields.title.trim(),
      description: fields.description.trim(),
      minutes: Number(fields.minutes),
      servings: Number(fields.servings),
      ingredients: [...selected.value],
      amounts: selected.value.map((id) => amounts[id].trim()),
      steps: lines.map((text, i) => ({ title: `Шаг ${i + 1}`, text })),
      image: '',
      photoData: await readPhoto(photo.value),
      videoId: youtubeId(video.value),
    })
    emit('created', data)
  })
}
</script>
<template>
  <form class="vue-form publish-form" @submit.prevent="submit">
    <h2>Новый рецепт</h2>
    <label
      >Название<input
        v-model="fields.title"
        class="form-control"
        required
        minlength="3"
        maxlength="120"
    /></label>
    <label
      >Описание<textarea
        v-model="fields.description"
        class="form-control"
        required
        maxlength="1500"
      ></textarea>
    </label>
    <div class="form-grid">
      <label
        >Тип блюда<select v-model="fields.type" class="form-select">
          <option v-for="(label, key) in types" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      ><label
        >Сложность<select v-model="fields.difficulty" class="form-select">
          <option v-for="(label, key) in difficulties" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      ><label
        >Время, минут<input
          v-model="fields.minutes"
          class="form-control"
          type="number"
          min="1"
          max="1440"
          required /></label
      ><label
        >Порций<input
          v-model="fields.servings"
          class="form-control"
          type="number"
          min="1"
          max="50"
          required
      /></label>
    </div>
    <IngredientPicker v-model="selected" :options="ingredients" />
    <label v-for="id in selected" :key="id"
      >{{ ingredients.find((item) => item.id === id)?.name }} — количество<input
        v-model="amounts[id]"
        class="form-control"
        :data-amount="id"
        placeholder="Например, 200 г"
        required
    /></label>
    <label
      >Шаги приготовления — каждый с новой строки<textarea
        v-model="steps"
        class="form-control"
        rows="5"
        required
      ></textarea>
    </label>
    <label
      >Совет<textarea
        v-model="fields.note"
        class="form-control"
        maxlength="1000"
      ></textarea>
    </label>
    <label
      >Фото (JPG, PNG, WebP, до 1 МБ)<input
        type="file"
        class="form-control"
        accept="image/jpeg,image/png,image/webp"
        @change="photo = $event.target.files[0] || null"
    /></label>
    <label
      >Ссылка на YouTube (необязательно)<input
        v-model="video"
        class="form-control"
        type="url"
        placeholder="https://www.youtube.com/watch?v=…"
    /></label>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    <button class="btn btn-dark" :disabled="busy">
      {{ busy ? 'Публикуем…' : 'Опубликовать' }}
    </button>
  </form>
</template>
