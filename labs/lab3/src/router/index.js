import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "../composables/useAuth";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import RegisterView from "../views/RegisterView.vue";
import VacancyView from "../views/VacancyView.vue";
import ProfileView from "../views/ProfileView.vue";
import EmployerView from "../views/EmployerView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView, meta: { title: "Поиск вакансий" } },
    {
      path: "/login",
      name: "login",
      component: LoginView,
      meta: { guestOnly: true, title: "Вход" },
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
      meta: { guestOnly: true, title: "Регистрация" },
    },
    {
      path: "/vacancies/:id",
      component: VacancyView,
      props: true,
      meta: { title: "Вакансия" },
    },
    {
      path: "/profile",
      component: ProfileView,
      meta: { requiresAuth: true, role: "applicant", title: "Мой профиль" },
    },
    {
      path: "/employer",
      component: EmployerView,
      meta: {
        requiresAuth: true,
        role: "employer",
        title: "Кабинет работодателя",
      },
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const { user, isAuthenticated } = useAuth();
  if (to.meta.requiresAuth && !isAuthenticated.value)
    return { name: "login", query: { return: to.fullPath } };
  if (to.meta.role && user.value?.role !== to.meta.role)
    return user.value?.role === "employer" ? "/employer" : "/profile";
  if (to.meta.guestOnly && isAuthenticated.value)
    return user.value?.role === "employer" ? "/employer" : "/profile";
});
router.afterEach((to) => {
  document.title = `${to.meta.title || "Careerly"} — Careerly`;
});
export default router;
