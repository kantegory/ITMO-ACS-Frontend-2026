<template>
  <div class="container py-5 text-center">
    <h1 class="display-4 fw-bold text-accent">404</h1>
    <p class="lead">Такой страницы нет.</p>
    <RouterLink class="btn btn-accent" :to="{ name: 'search' }">К ресторанам</RouterLink>
  </div>
</template>
