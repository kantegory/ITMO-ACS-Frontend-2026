import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import SearchView from '@/views/SearchView.vue';

const routes = [
  { path: '/', name: 'search', component: SearchView, meta: { title: 'Поиск ресторанов' } },
  {
    path: '/restaurants/:id(\\d+)',
    name: 'restaurant',
    component: () => import('@/views/RestaurantView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { title: 'Ресторан' },
  },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Вход', guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { title: 'Регистрация', guestOnly: true } },
  { path: '/profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { title: 'Личный кабинет', requiresAuth: true } },
  { path: '/bookings', name: 'bookings', component: () => import('@/views/BookingsView.vue'), meta: { title: 'Мои брони', requiresAuth: true } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'Страница не найдена' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? undefined : { top: 0 }),
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { next: to.fullPath } };
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'profile' };
  }
  return true;
});

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'TableBook'} — TableBook`;
});

export default router;
