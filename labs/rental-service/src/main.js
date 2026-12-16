import {createApp} from 'vue';
import {createRouter, createWebHistory} from 'vue-router';
import App from './App.vue';
import HomeView from './views/HomeView.vue';
import PropertyView from './views/PropertyView.vue';
import AuthView from './views/AuthView.vue';
import CabinetView from './views/CabinetView.vue';
import {restoreSession, currentUser, signOut} from './composables/useAuth';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {path: '/', component: HomeView},
        {path: '/properties/:id', component: PropertyView},
        {path: '/login', component: AuthView, props: {mode: 'login'}},
        {path: '/register', component: AuthView, props: {mode: 'register'}},
        {path: '/cabinet', component: CabinetView, meta: {requiresAuth: true}},
        {path: '/:pathMatch(.*)*', redirect: '/'}
    ],
    scrollBehavior: () => ({top: 0})
});

router.afterEach(to => {
    const titles = {
        '/': 'Аренда жилья — но сначала оплати комиссию',
        '/login': 'Вход — Аренда жилья',
        '/register': 'Регистрация — Аренда жилья',
        '/cabinet': 'Личный кабинет — Аренда жилья'
    };
    if (titles[to.path]) document.title = titles[to.path];
});

router.beforeEach(async to => {
    if (!currentUser.value && (localStorage.getItem('rentalAccessToken') || sessionStorage.getItem('rentalAccessToken'))) {
        await restoreSession();
    }
    if (to.meta.requiresAuth && !currentUser.value) return {path: '/login', query: {next: to.fullPath}};
    if ((to.path === '/login' || to.path === '/register') && currentUser.value) return '/cabinet';
});

window.addEventListener('rental-auth-expired', () => {
    signOut();
    if (router.currentRoute.value.path !== '/login') router.push('/login');
});

restoreSession().finally(() => createApp(App).use(router).mount('#app'));
