<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import SiteHeader from './components/SiteHeader.vue';

const route = useRoute();
const main = ref(null);

watch(() => route.path, () => {
  main.value?.focus({ preventScroll: true });
}, { flush: 'post' });
</script>

<template>
  <a class="visually-hidden-focusable d-inline-block p-2" href="#main" @click.prevent="main.focus()">
    К основному содержимому
  </a>
  <SiteHeader />
  <main id="main" ref="main" tabindex="-1" class="container py-4 py-md-5">
    <RouterView v-if="route.matched.length" :key="route.path" />
    <template v-else>
      <h1>Страница не найдена</h1>
      <RouterLink :to="{ name: 'catalog' }">Открыть каталог</RouterLink>
    </template>
  </main>
</template>
