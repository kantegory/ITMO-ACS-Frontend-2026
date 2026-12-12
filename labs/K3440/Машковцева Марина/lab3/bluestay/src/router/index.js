import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  linkExactActiveClass: 'active',

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: 'BlueStay — аренда недвижимости'
      }
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('@/views/CatalogView.vue'),
      meta: {
        title: 'Каталог — BlueStay'
      }
    },
    {
      path: '/property/:id',
      name: 'property',
      component: () => import('@/views/PropertyView.vue'),
      meta: {
        title: 'Объявление — BlueStay'
      }
    },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Вход — BlueStay' } },
    { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { title: 'Регистрация — BlueStay' } },
    { path: '/profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { title: 'Личный кабинет — BlueStay', requiresAuth: true } },
    { path: '/history', name: 'history', component: () => import('@/views/HistoryView.vue'), meta: { title: 'История — BlueStay', requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],

  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title || 'BlueStay'
})

export default router
