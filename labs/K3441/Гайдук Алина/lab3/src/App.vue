<script setup>
import { RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import { useAuth } from './composables/useAuth.js'

const { restoreSession } = useAuth()
void restoreSession()
</script>

<template>
  <SiteHeader />
  <main class="container page">
    <RouterView />
  </main>
</template>
