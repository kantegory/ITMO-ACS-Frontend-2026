<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getPropertyById } from '@/api/properties'
import { useAuthStore } from '@/stores/auth'
import { formatPrice } from '@/utils/format'
import MessageForm from '@/components/MessageForm.vue'
import PropertyGallery from '@/components/PropertyGallery.vue'

const route = useRoute()
const auth = useAuthStore()

const property = ref(null)
const loading = ref(true)
const error = ref('')

async function loadProperty(id) {
  loading.value = true
  error.value = ''
  property.value = null

  try {
    property.value = await getPropertyById(id)
  } catch (err) {
    error.value = err.response?.status === 404
      ? 'Объявление не найдено'
      : 'Не удалось загрузить объявление'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  loadProperty,
  { immediate: true }
)
</script>

<template>
  <section class="container py-5">
    <RouterLink to="/catalog" class="btn btn-outline-primary mb-4">
      Вернуться в каталог
    </RouterLink>

    <p v-if="loading" role="status">
      Загрузка объявления...
    </p>

    <p v-else-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </p>

    <template v-else-if="property">
      <h1>{{ property.title }}</h1>

      <p class="property-location mb-4">
        {{ property.location }}
      </p>

      <div class="row g-4">
        <div class="col-lg-7">
          <PropertyGallery
            :images="property.images"
            :title="property.title"
          />

          <h2 class="h4">Описание</h2>

          <p>{{ property.description }}</p>

          <h2 class="h4 mt-4">Условия аренды</h2>

          <ul>
            <li
              v-for="condition in property.conditions"
              :key="condition"
            >
              {{ condition }}
            </li>
          </ul>
        </div>

        <div class="col-lg-5">
          <div class="property-card p-4">
            <h2 class="property-price mb-4">
              {{ formatPrice(property.price) }} / мес.
            </h2>

            <dl class="row">
              <dt class="col-6">Площадь</dt>
              <dd class="col-6">{{ property.area }}</dd>

              <dt class="col-6">Комнаты</dt>
              <dd class="col-6">{{ property.rooms }}</dd>

              <dt class="col-6">Этаж</dt>
              <dd class="col-6">{{ property.floor }}</dd>

              <dt class="col-6">Срок аренды</dt>
              <dd class="col-6">{{ property.term }}</dd>
            </dl>

            <hr />

            <h3 class="h5">Владелец</h3>

            <p>{{ property.owner }}</p>

            <RouterLink
              v-if="!auth.isAuthenticated"
              :to="{
                name: 'login',
                query: { redirect: route.fullPath }
              }"
              class="btn btn-primary w-100"
            >
              Войти, чтобы связаться
            </RouterLink>
            <MessageForm v-else :key="property.id" :property="property" />
          </div>
        </div>
      </div>
    </template>
  </section>
</template>
