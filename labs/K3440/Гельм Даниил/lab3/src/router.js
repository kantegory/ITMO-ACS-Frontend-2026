import { createRouter, createWebHistory } from 'vue-router';
import AuthView from './views/AuthView.vue';
import CatalogView from './views/CatalogView.vue';
import ProfileView from './views/ProfileView.vue';
import RestaurantView from './views/RestaurantView.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'catalog', component: CatalogView },
    { path: '/restaurant/:id', name: 'restaurant', component: RestaurantView, props: true },
    { path: '/login', name: 'login', component: AuthView },
    { path: '/register', name: 'register', component: AuthView, props: { register: true } },
    { path: '/profile', name: 'profile', component: ProfileView },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});
