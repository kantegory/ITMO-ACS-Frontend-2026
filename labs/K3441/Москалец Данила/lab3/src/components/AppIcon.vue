<script setup>
defineProps({ name: { type: String, required: true } });

const sprite = import.meta.env.BASE_URL + "icons.svg";
</script>

<template>
    <svg class="icon me-1" aria-hidden="true" focusable="false">
        <use :href="sprite + '#' + name" />
    </svg>
</template>
