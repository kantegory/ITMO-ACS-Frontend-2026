import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('@/views/HomePage.vue') },
    { path: '/vacancies', component: () => import('@/views/VacanciesPage.vue') },
    { path: '/vacancies/:id', component: () => import('@/views/VacancyPage.vue') },
    { path: '/companies', component: () => import('@/views/CompaniesPage.vue') },
    { path: '/companies/:id', component: () => import('@/views/CompanyPage.vue') },
    { path: '/login', component: () => import('@/views/LoginPage.vue') },
    { path: '/register', component: () => import('@/views/RegisterPage.vue') },
    { path: '/account', component: () => import('@/views/AccountPage.vue'), meta: { requiresAuth: true, role: 'jobseeker' } },
    { path: '/employer', component: () => import('@/views/EmployerPage.vue'), meta: { requiresAuth: true, role: 'employer' } }
  ]
})

router.beforeEach((to) => {
  const user = JSON.parse(localStorage.getItem('jobhub-vue-user') || 'null')
  if (to.meta.requiresAuth && (!user || !localStorage.getItem('jobhub-vue-token'))) return '/login'
  if (to.meta.role && user?.role !== to.meta.role) return '/account'
})

export default router
