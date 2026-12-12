<script setup>
import { ref } from "vue";
import AppIcon from "./AppIcon.vue";

const emit = defineEmits(["search"]);
const text = ref("");
const category = ref("");
const price = ref("");
const discount = ref(false);

function search() {
    const params = new URLSearchParams();
    if (text.value.trim()) params.set("q", text.value.trim());
    if (category.value) params.set("category", category.value);
    if (price.value !== "") params.set("price_lte", price.value);
    if (discount.value) params.set("discount_gte", "1");
    emit("search", params);
}

function reset() {
    text.value = "";
    category.value = "";
    price.value = "";
    discount.value = false;
    search();
}
</script>

<template>
    <form class="row g-3 mb-4" role="search" aria-label="Поиск услуг" @submit.prevent="search" @reset.prevent="reset">
        <div class="col-md-4">
            <label for="query" class="form-label">Услуга или компания</label>
            <input id="query" v-model="text" class="form-control" type="search">
        </div>
        <div class="col-md-4">
            <label for="category" class="form-label">Категория</label>
            <select id="category" v-model="category" class="form-select">
                <option value="">Все категории</option>
                <option>Охрана объектов</option>
                <option>Пультовое наблюдение</option>
            </select>
        </div>
        <div class="col-md-4">
            <label for="max-price" class="form-label">Цена до, ₽</label>
            <input id="max-price" v-model="price" class="form-control" type="number" min="0" step="0.01">
        </div>
        <div class="col-12">
            <div class="form-check">
                <input id="discount" v-model="discount" class="form-check-input" type="checkbox">
                <label for="discount" class="form-check-label">Только со скидкой</label>
            </div>
        </div>
        <div class="col-12">
            <button class="btn btn-primary me-1" type="submit" aria-controls="services">
                <AppIcon name="search" />Найти
            </button>
            <button class="btn btn-outline-secondary" type="reset" aria-controls="services">Сбросить</button>
        </div>
    </form>
</template>
