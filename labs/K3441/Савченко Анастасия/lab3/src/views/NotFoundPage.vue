<template>
  <base-layout>
    <h1>Страница не найдена</h1>
    <p>Такой страницы нет. Возможно, ссылка устарела.</p>
    <router-link class="btn btn-primary" :to="{ name: 'restaurants' }">К ресторанам</router-link>
  </base-layout>
</template>

<script>
import BaseLayout from '@/layouts/BaseLayout.vue'

export default {
  name: 'NotFoundPage',

  components: { BaseLayout }
}
</script>
