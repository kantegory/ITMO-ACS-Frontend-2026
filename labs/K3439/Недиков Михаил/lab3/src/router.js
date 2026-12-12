import { createRouter, createWebHistory } from 'vue-router';
import CatalogView from './views/CatalogView.vue';
import NotFoundView from './views/NotFoundView.vue';

export const catalogLink = { name: 'catalog', hash: '#catalog' };

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', alias: '/index.html', name: 'catalog', component: CatalogView, meta: { title: 'Рестораны Петербурга' } },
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

router.afterEach(to => {
  document.title = to.meta.title + ' · За столом';
});

export default router;
