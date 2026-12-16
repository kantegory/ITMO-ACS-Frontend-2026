import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "../composables/useAuth";

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: "/",
      component: () => import("../views/HomeView.vue"),
      meta: { title: "Поиск работы" },
    },
    {
      path: "/vacancies",
      component: () => import("../views/VacanciesView.vue"),
      meta: { title: "Вакансии" },
    },
    {
      path: "/vacancies/:id",
      component: () => import("../views/VacancyView.vue"),
      meta: { title: "Вакансия" },
    },
    {
      path: "/login",
      component: () => import("../views/AuthView.vue"),
      meta: { title: "Вход" },
    },
    {
      path: "/register",
      component: () => import("../views/AuthView.vue"),
      meta: { title: "Регистрация" },
    },
    {
      path: "/profile",
      component: () => import("../views/ProfileView.vue"),
      meta: { title: "Личный кабинет", role: "candidate" },
    },
    {
      path: "/employer",
      component: () => import("../views/EmployerView.vue"),
      meta: { title: "Кабинет работодателя", role: "employer" },
    },
    {
      path: "/applications",
      component: () => import("../views/ApplicationsView.vue"),
      meta: { title: "Отклики", auth: true },
    },
    {
      path: "/candidates",
      component: () => import("../views/CandidatesView.vue"),
      meta: { title: "Поиск сотрудников", role: "employer" },
    },
    {
      path: "/candidates/:id",
      component: () => import("../views/ResumeView.vue"),
      meta: { title: "Резюме", role: "employer" },
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("../views/NotFoundView.vue"),
      meta: { title: "Страница не найдена" },
    },
  ],
});
router.beforeEach(async (to) => {
  const { user, restore } = useAuth();
  try {
    await restore();
  } catch {
    /* Повторный запрос выполняется при следующем переходе. */
  }
  if ((to.meta.auth || to.meta.role) && !user.value)
    return { path: "/login", query: { next: to.fullPath } };
  if (to.meta.role && user.value.role !== to.meta.role)
    return user.value.role === "employer" ? "/employer" : "/profile";
});
router.afterEach((to) => {
  document.title = `${to.meta.title} | FinderJobs`;
});
export default router;
