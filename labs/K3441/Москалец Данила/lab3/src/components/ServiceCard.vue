<script setup>
import AppIcon from "./AppIcon.vue";

defineProps({ service: { type: Object, required: true } });
defineEmits(["request"]);

const price = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});
</script>

<template>
    <article class="card card-body h-100">
        <h3 :id="'service-name-' + service.id" class="h5">{{ service.name }}</h3>
        <p :id="'service-company-' + service.id" class="mb-2">{{ service.company }}</p>
        <p>
            <span class="visually-hidden">{{ service.discount ? "Цена со скидкой" : "Цена" }}</span>
            <strong>{{ price.format(service.price) }}</strong>
            <span v-if="service.discount" class="ms-1">
                <span class="visually-hidden">Старая цена</span>
                <del class="text-body-secondary">{{ price.format(service.oldPrice) }}</del>
            </span>
        </p>
        <div>
            <button
                :id="'request-button-' + service.id"
                :aria-labelledby="'request-button-' + service.id + ' service-name-' + service.id + ' service-company-' + service.id"
                class="btn btn-outline-primary"
                type="button"
                @click="$emit('request', service)"
            >
                <AppIcon name="request" />Оставить заявку
            </button>
        </div>
    </article>
</template>
