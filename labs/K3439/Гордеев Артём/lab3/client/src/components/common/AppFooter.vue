<template>
  <footer class="py-4 mt-auto" role="contentinfo">
    <div class="container d-flex flex-wrap justify-content-between align-items-center">
      <div class="d-flex align-items-center">
        <svg class="icon fs-4 text-danger me-2" aria-hidden="true">
          <use xlink:href="#egg-fried" />
        </svg>
        <span class="text-muted small">&copy; 2026 «Отравись-ка». Кулинарный блог и сервис обмена рецептами.</span>
      </div>
      <ul class="nav">
        <li class="nav-item">
          <router-link :to="{ name: 'catalog' }" class="nav-link px-2 text-muted small">
            Каталог
          </router-link>
        </li>
        <li class="nav-item">
          <router-link :to="{ name: 'profile' }" class="nav-link px-2 text-muted small">
            Профиль
          </router-link>
        </li>
        <li class="nav-item">
          <router-link :to="{ name: 'login' }" class="nav-link px-2 text-muted small">
            Вход
          </router-link>
        </li>
      </ul>
    </div>
  </footer>
</template>
