import { createRouter, createWebHistory } from 'vue-router'

import useAuthStore from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'restaurants',
      component: () => import('../views/RestaurantsPage.vue'),
      meta: { title: 'Рестораны' }
    },
    {
      path: '/restaurants/:id',
      name: 'restaurant',
      component: () => import('../views/RestaurantPage.vue'),
      props: true,
      meta: { title: 'Ресторан' }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginPage.vue'),
      meta: { title: 'Вход', guestOnly: true }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterPage.vue'),
      meta: { title: 'Регистрация', guestOnly: true }
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfilePage.vue'),
      meta: { title: 'Личный кабинет', requiresAuth: true }
    },
    {
      path: '/bookings',
      name: 'bookings',
      component: () => import('../views/BookingsPage.vue'),
      meta: { title: 'Мои брони', requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('../views/NotFoundPage.vue'),
      meta: { title: 'Страница не найдена' }
    }
  ]
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuth) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuth) {
    return { name: 'restaurants' }
  }
})

router.afterEach((to) => {
  document.title = `${to.meta.title} — Столик`
})

export default router
