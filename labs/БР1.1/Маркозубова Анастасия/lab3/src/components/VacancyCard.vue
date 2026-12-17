<script setup>
import { money } from "../utils";
defineProps({ vacancy: { type: Object, required: true }, compact: Boolean });
</script>
<template>
  <article class="card vacancy-card">
    <span v-if="!compact" class="tag">{{ vacancy.industry }}</span>
    <component :is="compact ? 'h3' : 'h2'">{{ vacancy.title }}</component>
    <p>{{ vacancy.companyName || "Компания не указана" }}</p>
    <p class="salary">
      Зарплата: от <span>{{ money(vacancy.salary) }}</span>
    </p>
    <p v-if="!compact" class="muted">{{ vacancy.experience }}</p>
    <RouterLink class="button secondary" :to="`/vacancies/${vacancy.id}`"
      >Подробнее</RouterLink
    >
    <slot />
  </article>
</template>
