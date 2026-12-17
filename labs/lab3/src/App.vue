<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import SiteNav from './components/SiteNav.vue'

const route = useRoute()
watch(() => route.meta.title, title => { document.title = `${title || 'Столик'} — Столик` }, { immediate: true })
</script>

<template>
  <SiteNav />
  <RouterView />
</template>
