<script setup>
import { onMounted, ref } from "vue";
import { api } from "../api.js";
import { useRequest } from "../composables/useRequest.js";
import SearchFilters from "../components/SearchFilters.vue";
import ServiceCard from "../components/ServiceCard.vue";
import RequestDialog from "../components/RequestDialog.vue";

const { pending, error, run } = useRequest();
const services = ref([]);
const selectedService = ref(null);

async function loadServices(params) {
    services.value = [];
    const response = await run(signal => api.get("/services", { params, signal }));
    if (response) services.value = response.data;
}

onMounted(() => loadServices());
</script>

<template>
    <h1 class="h2 mb-3">Поиск охранных услуг</h1>
    <SearchFilters @search="loadServices" />
    <section aria-labelledby="results-title">
        <h2 id="results-title" class="visually-hidden">Результаты поиска</h2>
        <p role="status">
            <template v-if="pending">Загружаем услуги…</template>
            <template v-else-if="!error">
                {{ services.length ? "Найдено: " + services.length : "Услуги не найдены." }}
            </template>
        </p>
        <p v-if="error" class="alert alert-danger" role="alert">
            Не удалось загрузить услуги. Нажмите «Найти», чтобы повторить.
        </p>
        <div id="services" class="row g-3" :aria-busy="pending">
            <div v-for="service in services" :key="service.id" class="col-sm-6">
                <ServiceCard :service="service" @request="selectedService = $event" />
            </div>
        </div>
    </section>
    <RequestDialog v-if="selectedService" :service="selectedService" @close="selectedService = null" />
</template>
