import { createRouter, createWebHistory } from 'vue-router'
import CatalogPage from '../views/CatalogPage.vue'
import RecipePage from '../views/RecipePage.vue'
import LoginPage from '../views/LoginPage.vue'
import RegisterPage from '../views/RegisterPage.vue'
import ProfilePage from '../views/ProfilePage.vue'
import NotFoundPage from '../views/NotFoundPage.vue'
import { useAuth } from '../composables/useAuth.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'catalog', component: CatalogPage },
    { path: '/recipes/:id', name: 'recipe', component: RecipePage, props: true },
    { path: '/login', name: 'login', component: LoginPage, meta: { guestOnly: true } },
    { path: '/register', name: 'register', component: RegisterPage, meta: { guestOnly: true } },
    { path: '/profile', name: 'profile', component: ProfilePage, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
  ],
})

router.beforeEach(async to => {
  const { user, restoreFailed, restoreSession } = useAuth()

  if (to.meta.requiresAuth && !await restoreSession()) {
    return { name: 'login', replace: true }
  }

  if (to.meta.guestOnly && (user.value || (!restoreFailed.value && await restoreSession()))) {
    return { name: 'profile', replace: true }
  }
})

export default router
