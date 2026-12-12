<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useAuth } from "./composables/useAuth.js";

const route = useRoute();
const main = ref(null);
const { signedIn } = useAuth();

watch(() => route.name, (current, previous) => {
    if (previous) main.value?.focus({ preventScroll: true });
}, { flush: "post" });
</script>

<template>
    <a class="visually-hidden-focusable" href="#main-content">Перейти к основному содержимому</a>
    <header class="border-bottom">
        <nav class="navbar navbar-expand container flex-wrap" aria-label="Основное меню">
            <RouterLink class="navbar-brand" :to="{ name: 'catalog' }">Sangel</RouterLink>
            <div class="navbar-nav flex-wrap">
                <RouterLink class="nav-link" exact-active-class="active" :to="{ name: 'catalog' }">Услуги</RouterLink>
                <RouterLink class="nav-link" exact-active-class="active" :to="{ name: 'profile' }">Личный кабинет</RouterLink>
                <template v-if="!signedIn">
                    <RouterLink class="nav-link" exact-active-class="active" :to="{ name: 'login' }">Вход</RouterLink>
                    <RouterLink class="nav-link" exact-active-class="active" :to="{ name: 'register' }">Регистрация</RouterLink>
                </template>
            </div>
        </nav>
    </header>
    <main id="main-content" ref="main" class="container py-4" tabindex="-1">
        <RouterView :key="route.name" />
    </main>
</template>
