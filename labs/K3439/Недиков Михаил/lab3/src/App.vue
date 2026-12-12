<script setup>
import { useTemplateRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';

const route = useRoute();
const content = useTemplateRef('content');

function focusContent() {
  content.value?.focus({ preventScroll: true });
}

watch(() => route.path, focusContent, { flush: 'post' });
</script>

<template>
  <a class="visually-hidden-focusable skip-link" href="#main" @click.prevent="focusContent">К содержанию</a>
  <SiteHeader />
  <main id="main" ref="content" class="container site-shell" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>
  <SiteFooter />
</template>
