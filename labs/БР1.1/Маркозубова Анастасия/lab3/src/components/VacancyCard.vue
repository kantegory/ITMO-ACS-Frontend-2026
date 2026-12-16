<script setup>
import { money } from "../utils";
defineProps({ vacancy: { type: Object, required: true } });
</script>
<template>
  <article class="card vacancy-card">
    <span class="tag">{{ vacancy.industry }}</span>
    <h2>{{ vacancy.title }}</h2>
    <p class="salary">{{ money(vacancy.salary) }}</p>
    <p>{{ vacancy.companyName || "Компания не указана" }}</p>
    <p class="muted">{{ vacancy.experience }}</p>
    <RouterLink class="button secondary" :to="`/vacancies/${vacancy.id}`"
      >Подробнее</RouterLink
    >
    <slot />
  </article>
</template>
