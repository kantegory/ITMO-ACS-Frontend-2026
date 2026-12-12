import { createRouter, createWebHistory } from "vue-router";
import NotesPage from "./views/NotesPage.vue";

export default createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: "/", redirect: "/notes" },
        { path: "/notes", name: "notes", component: NotesPage }
    ]
});
