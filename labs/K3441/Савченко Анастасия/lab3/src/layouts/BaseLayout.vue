<template>
  <a class="visually-hidden-focusable" href="#main">Перейти к содержимому</a>

  <app-header />

  <main class="container my-4" id="main" tabindex="-1">
    <slot />
  </main>

  <footer class="container border-top py-3 text-secondary">Столик, 2026</footer>
</template>

<script>
import AppHeader from '@/components/common/AppHeader.vue'

export default {
  name: 'BaseLayout',

  components: { AppHeader }
}
</script>
