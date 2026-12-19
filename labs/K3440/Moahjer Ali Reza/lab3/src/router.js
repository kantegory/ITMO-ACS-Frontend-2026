import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth'
import CatalogView from './views/CatalogView.vue'
import CarpetView from './views/CarpetView.vue'
import AuthView from './views/AuthView.vue'
import ProfileView from './views/ProfileView.vue'
import NotFound from './views/NotFound.vue'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
  routes: [
    { path: '/', component: CatalogView, meta: { title: 'Каталог ковров' } },
    { path: '/carpets/:id', component: CarpetView, props: true, meta: { title: 'Ковёр' } },
    { path: '/login', component: AuthView, meta: { title: 'Вход', guest: true } },
    { path: '/register', component: AuthView, props: { registering: true }, meta: { title: 'Регистрация', guest: true } },
    { path: '/profile', component: ProfileView, meta: { title: 'Личный кабинет', protected: true } },
    { path: '/:pathMatch(.*)*', component: NotFound, meta: { title: 'Страница не найдена' } }
  ]
})

router.beforeEach(to => {
  const { signedIn } = useAuth()
  if (to.meta.protected && !signedIn.value) return '/login'
  if (to.meta.guest && signedIn.value) return '/profile'
})
router.afterEach(to => {
  document.title = to.meta.title + ' — CarpetShop'
})
export default router
