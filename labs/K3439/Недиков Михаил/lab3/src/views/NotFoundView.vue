<script setup>
import { catalogLink } from '../navigation.js';
</script>

<template>
  <div class="detail-page">
    <div class="empty-state">
      <h1>Страница не найдена</h1>
      <RouterLink class="btn btn-olive" :to="catalogLink">Открыть каталог</RouterLink>
    </div>
  </div>
</template>
