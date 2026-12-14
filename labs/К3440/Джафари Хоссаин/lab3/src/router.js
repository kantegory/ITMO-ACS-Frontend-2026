import { createRouter, createWebHistory } from 'vue-router'
import Catalog from './views/Catalog.vue'
import Workout from './views/Workout.vue'
import Auth from './views/Auth.vue'
import Profile from './views/Profile.vue'
import Blog from './views/Blog.vue'
import Home from './views/Home.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/workouts', component: Catalog },
    { path: '/workouts/:id', component: Workout },
    { path: '/login', component: Auth, props: { mode: 'login' } },
    { path: '/register', component: Auth, props: { mode: 'register' } },
    { path: '/profile', component: Profile },
    { path: '/blog', component: Blog },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
