<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppIcon from "../components/AppIcon.vue";
import { useAuth } from "../composables/useAuth.js";
import { useRequest } from "../composables/useRequest.js";

const router = useRouter();
const { signedIn, signOut, authorizedRequest } = useAuth();
const { pending, error, run } = useRequest();
const profile = ref(null);
const orders = ref([]);

async function loadProfile() {
    const response = await run(signal => Promise.all([
        authorizedRequest({ url: "/me", signal }),
        authorizedRequest({ url: "/requests", signal })
    ]));
    if (response) {
        profile.value = response[0].data;
        orders.value = response[1].data;
    }
}

function logout() {
    signOut();
    router.push({ name: "login" });
}

onMounted(() => {
    if (signedIn.value) loadProfile();
});
</script>

<template>
    <h1 class="h2 mb-3">Личный кабинет</h1>
    <template v-if="!signedIn">
        <p v-if="error?.response?.status === 401" role="status">Сеанс завершён.</p>
        <p>
            <RouterLink :to="{ name: 'login' }">Войдите</RouterLink> или
            <RouterLink :to="{ name: 'register' }">зарегистрируйтесь</RouterLink>, чтобы посмотреть свои заявки.
        </p>
    </template>
    <p v-else-if="pending" role="status">Загружаем профиль и заявки…</p>
    <div v-else-if="error">
        <p class="alert alert-danger" role="alert">Не удалось загрузить профиль.</p>
        <button class="btn btn-outline-secondary" type="button" @click="loadProfile">Повторить</button>
    </div>
    <template v-else-if="profile">
        <div class="mb-4">
            <p class="fw-semibold mb-1">{{ profile.firstName }} {{ profile.lastName }}</p>
            <p id="profile-email">{{ profile.email }}</p>
            <button class="btn btn-outline-secondary" type="button" @click="logout">
                <AppIcon name="logout" />Выйти
            </button>
        </div>
        <section aria-labelledby="requests-title">
            <h2 id="requests-title" class="h4">Мои заявки</h2>
            <p v-if="!orders.length">
                Заявок пока нет. <RouterLink :to="{ name: 'catalog' }">Посмотреть услуги</RouterLink>.
            </p>
            <ul v-else id="requests" class="list-group">
                <li v-for="order in orders" :key="order.id" class="list-group-item">
                    <h3 class="h6 mb-1">{{ order.service?.name || "Услуга" }}</h3>
                    <p v-if="order.service" class="mb-1">{{ order.service.company }}</p>
                    <p class="mb-0">Статус: {{ order.status }}</p>
                    <p v-if="order.description" class="mb-0 mt-1">{{ order.description }}</p>
                </li>
            </ul>
        </section>
    </template>
</template>
