import { createRouter, createWebHistory } from 'vue-router'
import SearchView from '../views/SearchView.vue'
import RestaurantView from '../views/RestaurantView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import AccountView from '../views/AccountView.vue'
import HistoryView from '../views/HistoryView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: SearchView, meta: { title: 'Рестораны' } },
    { path: '/restaurant/:id', component: RestaurantView, meta: { title: 'Ресторан' } },
    { path: '/login', component: LoginView, meta: { title: 'Вход' } },
    { path: '/register', component: RegisterView, meta: { title: 'Регистрация' } },
    { path: '/account', component: AccountView, meta: { title: 'Личный кабинет' } },
    { path: '/history', component: HistoryView, meta: { title: 'Мои бронирования' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
