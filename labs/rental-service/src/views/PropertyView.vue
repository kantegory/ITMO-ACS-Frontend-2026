<script setup>
import {ref, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {api, getErrorMessage} from '../composables/useApi';
import {currentUser} from '../composables/useAuth';
import {openChat} from '../composables/useChat';

const route = useRoute();
const router = useRouter();
const property = ref(null);
const loading = ref(true);
const error = ref('');

watch(() => route.params.id, async id => {
  loading.value = true;
  error.value = '';
  try {
    const {data} = await api.get(`/properties/${encodeURIComponent(id)}`);
    property.value = data;
    document.title = `${data.title} — Аренда жилья`;
  } catch (reason) {
    error.value = getErrorMessage(reason);
  } finally {
    loading.value = false;
  }
}, {immediate: true});

function chat(event) {
  if (!currentUser.value) {
    router.push('/login');
    return;
  }
  openChat(property.value, event.currentTarget);
}
</script>

<template>
  <main id="main-content" class="container detail-page" tabindex="-1">
    <RouterLink class="back-link" to="/">
      <svg class="icon" aria-hidden="true">
        <use href="/assets/icons.svg#arrow-left"></use>
      </svg>
      Назад к поиску
    </RouterLink>
    <p v-if="loading" class="state-message">Загрузка объекта...</p>
    <p v-else-if="error" class="state-message error-message" role="alert">{{ error }}</p>
    <article v-else-if="property" class="detail-layout">
      <div><img class="detail-image" :src="property.img" :alt="property.title"></div>
      <div class="detail-copy"><h1>{{ property.title }}</h1>
        <div class="detail-facts"><span><svg class="icon text-primary" aria-hidden="true"><use
            href="/assets/icons.svg#geo-alt-fill"></use></svg> {{ property.city }}</span><span><svg
            class="icon text-primary" aria-hidden="true"><use
            href="/assets/icons.svg#door-open"></use></svg> {{ property.rooms }} комн.</span><span><svg
            class="icon text-primary" aria-hidden="true"><use
            href="/assets/icons.svg#bounding-box"></use></svg> {{ property.area }} м²</span></div>
        <p class="detail-price">{{ property.price.toLocaleString('ru-RU') }} ₽/мес</p>
        <div class="detail-description"><h2>Описание</h2>
          <p>{{ property.desc }}</p></div>
        <div class="detail-description"><h2>Условия аренды</h2>
          <ul>
            <li v-for="condition in property.conditions" :key="condition">{{ condition }}</li>
          </ul>
        </div>
        <div class="owner-box">
          <div class="owner-avatar">{{ property.owner.charAt(0) }}</div>
          <div class="owner-details"><strong>{{ property.owner }}</strong><small>Арендодатель</small></div>
          <button class="btn btn-primary ms-auto" type="button" aria-haspopup="dialog" @click="chat">
            <svg class="icon" aria-hidden="true">
              <use href="/assets/icons.svg#chat"></use>
            </svg>
            Написать арендодателю
          </button>
        </div>
      </div>
    </article>
  </main>
</template>
