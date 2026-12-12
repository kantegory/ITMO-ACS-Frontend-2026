import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'notes', component: () => import('@/views/NotesPage.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

export default router
