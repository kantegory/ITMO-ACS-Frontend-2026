<script setup>
defineProps({
    title: { type: String, required: true },
    text: { type: String, required: true }
});
</script>

<template>
    <article class="card h-100">
        <div class="card-body">
            <h3 class="h6 card-title text-break">{{ title }}</h3>
            <p class="card-text text-break">{{ text }}</p>
        </div>
    </article>
</template>

<style scoped>
.card-text {
    white-space: pre-wrap;
}
</style>
