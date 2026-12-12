import { createRouter, createWebHashHistory } from 'vue-router'
import { api } from './api.js'
import { saveSession, session } from './session.js'
import CatalogView from './views/CatalogView.vue'

const routes = [
  { path: '/', name: 'catalog', component: CatalogView, meta: { title: 'Рецепты' } },
  { path: '/recipe/:id', name: 'recipe', component: () => import('./views/RecipeView.vue'), meta: { title: 'Рецепт' } },
  { path: '/author/:id', name: 'author', component: () => import('./views/AuthorView.vue'), meta: { title: 'Автор' } },
  { path: '/login', name: 'login', component: () => import('./views/AuthView.vue'), meta: { title: 'Вход' } },
  { path: '/register', name: 'register', component: () => import('./views/AuthView.vue'), meta: { title: 'Регистрация' } },
  { path: '/profile', name: 'profile', component: () => import('./views/ProfileView.vue'), meta: { title: 'Личный кабинет', requiresAuth: true } },
  { path: '/publish', name: 'publish', component: () => import('./views/PublishView.vue'), meta: { title: 'Добавить рецепт', requiresAuth: true } },
  { path: '/:pathMatch(.*)*', name: 'missing', component: () => import('./views/MissingView.vue'), meta: { title: 'Страница не найдена' } },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0 }
  },
})

export function loginLocation(route) {
  return { name: 'login', query: { next: route.fullPath } }
}

export function afterLogin(next) {
  if (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) {
    const route = router.resolve(next)
    if (route.name && !['login', 'register', 'missing'].includes(route.name)) return route.fullPath
  }
  return { name: 'profile' }
}

let restored = false
router.beforeEach(async (to) => {
  if (!restored) {
    restored = true
    const current = session.value
    if (current) {
      try {
        const user = await api('/me')
        if (session.value?.accessToken === current.accessToken) saveSession({ ...current, user })
      } catch {}
    }
  }
  if (to.meta.requiresAuth && !session.value) return loginLocation(to)
})

router.afterEach((to) => {
  document.title = to.meta.title + ' - Щепотка'
})
