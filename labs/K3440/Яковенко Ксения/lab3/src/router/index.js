import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../views/CatalogView.vue'),
      meta: { title: 'Рецепты' },
    },
    {
      path: '/recipes/:id',
      component: () => import('../views/RecipeView.vue'),
      meta: { title: 'Рецепт' },
    },
    {
      path: '/login',
      component: () => import('../views/AuthView.vue'),
      meta: { title: 'Вход' },
    },
    {
      path: '/register',
      component: () => import('../views/AuthView.vue'),
      meta: { title: 'Регистрация' },
    },
    {
      path: '/profile',
      component: () => import('../views/ProfileView.vue'),
      meta: { title: 'Мой профиль', auth: true },
    },
    {
      path: '/authors',
      component: () => import('../views/AuthorsView.vue'),
      meta: { title: 'Кулинары' },
    },
    {
      path: '/authors/:id',
      component: () => import('../views/AuthorView.vue'),
      meta: { title: 'Блог кулинара' },
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('../views/NotFoundView.vue'),
      meta: { title: 'Страница не найдена' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.beforeEach((to) => {
  if (to.meta.auth && !useAuth().user.value)
    return { path: '/login', query: { next: to.fullPath } }
})
router.afterEach((to) => {
  document.title = `${to.meta.title} — Приготовили`
})
export default router
