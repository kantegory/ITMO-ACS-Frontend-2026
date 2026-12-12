import { createRouter, createWebHistory } from 'vue-router';
import { useSession } from './composables/useSession.js';
import { afterAuth, restaurantLink } from './navigation.js';
import AccountView from './views/AccountView.vue';
import AuthView from './views/AuthView.vue';
import CatalogView from './views/CatalogView.vue';
import NotFoundView from './views/NotFoundView.vue';
import RestaurantView from './views/RestaurantView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', alias: '/index.html', name: 'catalog', component: CatalogView, meta: { title: 'Рестораны Петербурга' } },
    { path: '/restaurants/:id', name: 'restaurant', component: RestaurantView, props: true, meta: { title: 'Ресторан' } },
    {
      path: '/restaurant.html',
      redirect: ({ query, hash }) => {
        const { id, ...rest } = query;
        if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) return restaurantLink('_');
        return { ...restaurantLink(id), query: rest, hash };
      },
    },
    { path: '/login', alias: '/login.html', name: 'login', component: AuthView, meta: { guestOnly: true, title: 'Вход' } },
    {
      path: '/register', alias: '/register.html', name: 'register', component: AuthView,
      props: { register: true }, meta: { guestOnly: true, title: 'Регистрация' },
    },
    {
      path: '/account', alias: '/account.html', name: 'account', component: AccountView,
      meta: { requiresAuth: true, title: 'Личный кабинет' },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: 'Страница не найдена' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      const target = document.getElementById(to.hash.slice(1));
      if (target) return { el: target };
    }
    if (to.path !== from.path) return { top: 0 };
  },
});

router.beforeEach(async to => {
  if (!to.meta.requiresAuth && !to.meta.guestOnly) return;
  const { ensureSession } = useSession();
  const user = await ensureSession().catch(() => undefined);

  if (to.meta.requiresAuth && user === null) return { name: 'login', replace: true };
  if (to.meta.guestOnly && user) return { ...afterAuth(to.query.restaurant), replace: true };
});

router.afterEach((to, from, failure) => {
  if (!failure && to.path !== from.path) document.title = to.meta.title + ' · За столом';
});

export default router;
