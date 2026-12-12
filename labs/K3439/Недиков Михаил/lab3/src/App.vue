<script setup>
import { onMounted, useTemplateRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import { useSession } from './composables/useSession.js';

const route = useRoute();
const { ensureSession } = useSession();
const content = useTemplateRef('content');

function focusContent() {
  content.value?.focus({ preventScroll: true });
}

onMounted(() => ensureSession().catch(() => {}));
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
