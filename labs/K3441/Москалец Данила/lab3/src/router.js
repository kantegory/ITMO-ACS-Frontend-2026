import { createRouter, createWebHistory } from "vue-router";
import CatalogPage from "./views/CatalogPage.vue";
import AccountPage from "./views/AccountPage.vue";
import ProfilePage from "./views/ProfilePage.vue";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: "/", name: "catalog", component: CatalogPage, meta: { title: "Поиск услуг" } },
        { path: "/login", name: "login", component: AccountPage, meta: { title: "Вход" } },
        {
            path: "/register", name: "register", component: AccountPage,
            props: { register: true }, meta: { title: "Регистрация" }
        },
        { path: "/profile", name: "profile", component: ProfilePage, meta: { title: "Личный кабинет" } },
        { path: "/:pathMatch(.*)*", redirect: { name: "catalog" } }
    ],
    scrollBehavior(to, from, position) {
        if (to.hash === "#main-content") return { el: to.hash };
        return position || { top: 0 };
    }
});

router.afterEach(to => {
    document.title = to.meta.title + " — Sangel";
});

export default router;
