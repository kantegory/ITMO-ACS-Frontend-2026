<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getCarpet } from '../api'
import { useRequest } from '../composables/useRequest'
import { shapes, priceLabel } from '../format'
import CarpetImage from '../components/CarpetImage.vue'
import NotFound from './NotFound.vue'

const props = defineProps({ id: String })
const carpet = ref(null)
const missing = ref(false)
const { run, busy, error } = useRequest()
let active = true
onUnmounted(() => { active = false })
onMounted(() => run(async () => {
  try {
    carpet.value = await getCarpet(props.id)
    if (active) document.title = carpet.value.title + ' — CarpetShop'
  } catch (err) {
    if (err.status !== 404) throw err
    missing.value = true
    if (active) document.title = 'Ковёр не найден — CarpetShop'
  }
}))
</script>

<template>
  <NotFound v-if="missing" title="Ковёр не найден" />
  <template v-else>
    <RouterLink to="/" class="d-inline-block mb-3">← В каталог</RouterLink>
    <p v-if="busy" role="status">Загрузка...</p>
    <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
    <article v-if="carpet" class="row gy-3">
      <div class="col-md-6"><CarpetImage :carpet="carpet" large /></div>
      <div class="col-md-6">
        <h1 class="h2">{{ carpet.title }}</h1>
        <p class="text-muted">{{ carpet.category?.title }}</p>
        <p>{{ carpet.description }}</p>
        <p class="fs-4 fw-bold">{{ priceLabel(carpet.price) }}</p>
        <p>Рейтинг: {{ carpet.rating_avg }} из 5 (отзывов: {{ carpet.reviews_count }})</p>
        <p>В наличии: {{ carpet.stock }} шт.</p>
        <h2 class="h5">Характеристики</h2>
        <ul>
          <li>Форма: {{ shapes[carpet.shape] }}</li>
          <li v-if="carpet.diameter">Диаметр: {{ carpet.diameter }} см</li>
          <li v-else>Размер: {{ carpet.length }} × {{ carpet.width }} см</li>
          <li>Материал: {{ carpet.material }}</li>
          <li>Цвет: {{ carpet.color }}</li>
          <li>Рисунок: {{ carpet.pattern }}</li>
          <li>Ручная работа: {{ carpet.is_handmade ? 'да' : 'нет' }}</li>
        </ul>
      </div>
    </article>
  </template>
</template>
