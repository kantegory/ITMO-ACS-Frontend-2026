import { createRouter, createWebHistory } from 'vue-router';
import { api } from './api.js';

const routes = [
  { path: '/', component: () => import('./pages/CatalogPage.vue'), meta: { title: 'Рестораны' } },
  {
    path: '/restaurant',
    component: () => import('./pages/RestaurantPage.vue'),
    meta: { title: 'О ресторане' },
  },
  {
    path: '/tables',
    component: () => import('./pages/TablesPage.vue'),
    meta: { title: 'Выбор столика' },
  },
  {
    path: '/booking',
    component: () => import('./pages/BookingPage.vue'),
    meta: { title: 'Контактные данные' },
  },
  {
    path: '/login',
    component: () => import('./pages/AuthPage.vue'),
    meta: { title: 'Вход', public: true },
  },
  {
    path: '/register',
    component: () => import('./pages/AuthPage.vue'),
    meta: { title: 'Регистрация', public: true },
  },
  {
    path: '/profile',
    component: () => import('./pages/ProfilePage.vue'),
    meta: { title: 'Профиль' },
  },
  {
    path: '/bookings',
    component: () => import('./pages/BookingsPage.vue'),
    meta: { title: 'Мои бронирования' },
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('./pages/NotFoundPage.vue'),
    meta: { title: 'Страница не найдена', public: true },
  },
];

// Возврат после входа разрешен только на известные страницы этого приложения.
export function safeReturnTo(value) {
  try {
    const url = new URL(value || '/profile', location.origin);
    if (
      url.origin === location.origin &&
      routes.some((route) => route.path === url.pathname && !route.meta.public)
    ) {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    /* Некорректная ссылка не мешает входу. */
  }
  return '/profile';
}

const router = createRouter({ history: createWebHistory(), routes });
router.beforeEach((to) => {
  if (!to.meta.public && !api.getSession())
    return { path: '/login', query: { returnTo: to.fullPath } };
});
router.afterEach((to) => {
  document.title = `${to.meta.title} - BaT`;
});
export default router;
