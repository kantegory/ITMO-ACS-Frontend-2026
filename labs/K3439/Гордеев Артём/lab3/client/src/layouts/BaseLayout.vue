<template>
  <div class="d-flex flex-column min-vh-100">
    <a href="#main-content" class="skip-link visually-hidden-focusable">
      Перейти к основному контенту
    </a>

    <app-header />

    <main id="main-content" class="py-4 flex-grow-1" role="main">
      <slot />
    </main>

    <app-footer />

    <add-recipe-modal />
  </div>
</template>

<script setup>
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
import AddRecipeModal from '@/components/recipes/AddRecipeModal.vue'
</script>
