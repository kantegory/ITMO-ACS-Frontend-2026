<script setup>
import {computed} from 'vue';
import {useRoute} from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import ChatModal from './components/ChatModal.vue';

const route = useRoute();
const showFooter = computed(() => route.path === '/');
</script>

<template>
  <a class="skip-link" href="#main-content">Перейти к основному содержимому</a>
  <AppHeader/>
  <RouterView/>
  <ChatModal/>
  <footer v-if="showFooter" class="footer">
    <div class="container">© 2026 Аренда жилья. Лабораторная работа.</div>
  </footer>
</template>
