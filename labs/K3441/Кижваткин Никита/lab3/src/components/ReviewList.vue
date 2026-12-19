<script setup>
import { computed } from 'vue';
import { useFormat } from '@/composables/useFormat';
import RatingBadge from './RatingBadge.vue';

const props = defineProps({ reviews: { type: Array, required: true } });
const { formatDate } = useFormat();

const sorted = computed(() => [...props.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
</script>

<template>
  <div>
    <p v-if="!sorted.length" class="text-muted-tb">Отзывов пока нет — станьте первым.</p>
    <article v-for="r in sorted" :key="r.id" class="mb-3">
      <div class="d-flex justify-content-between">
        <strong>{{ r.userName }}</strong>
        <RatingBadge :value="r.rating" />
      </div>
      <p class="mb-1">{{ r.text }}</p>
      <small class="text-muted-tb"><time :datetime="r.createdAt">{{ formatDate(r.createdAt) }}</time></small>
    </article>
  </div>
</template>
