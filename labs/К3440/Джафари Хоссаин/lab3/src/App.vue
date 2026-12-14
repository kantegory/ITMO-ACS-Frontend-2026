<template>
  <header class="site-header">
    <nav class="container d-flex flex-wrap gap-3 align-items-center py-3" aria-label="Основная навигация">
      <RouterLink class="brand me-auto" to="/">Fitness Platform</RouterLink>
      <RouterLink class="nav-link-icon" to="/workouts">
        <svg class="nav-icon" aria-hidden="true" focusable="false">
          <use href="/assets/sprite.svg#workouts"></use>
        </svg>
        Тренировки
      </RouterLink>
      <RouterLink class="nav-link-icon" to="/blog">
        <svg class="nav-icon" aria-hidden="true" focusable="false">
          <use href="/assets/sprite.svg#blog"></use>
        </svg>
        Блог
      </RouterLink>
      <RouterLink class="nav-link-icon" to="/profile">
        <svg class="nav-icon" aria-hidden="true" focusable="false">
          <use href="/assets/sprite.svg#profile"></use>
        </svg>
        Кабинет
      </RouterLink>
      <RouterLink class="nav-link-icon" to="/login">
        <svg class="nav-icon" aria-hidden="true" focusable="false">
          <use href="/assets/sprite.svg#login"></use>
        </svg>
        Войти
      </RouterLink>
    </nav>
  </header>
  <main class="container py-5">
    <RouterView :key="$route.path" />
  </main>
  <footer class="container py-4">Fitness Platform · Учебный проект ИТМО</footer>
</template>
