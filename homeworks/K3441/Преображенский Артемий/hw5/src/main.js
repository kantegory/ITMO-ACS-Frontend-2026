import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import NotesPage from './views/NotesPage.vue'
import { createPinia } from 'pinia'
import { persist } from 'pinia-persists'
import 'bootstrap/dist/css/bootstrap.min.css'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: NotesPage }]
})

const pinia = createPinia().use(persist({ prefix: 'frontend_hw5' }))
createApp(App).use(pinia).use(router).mount('#app')
