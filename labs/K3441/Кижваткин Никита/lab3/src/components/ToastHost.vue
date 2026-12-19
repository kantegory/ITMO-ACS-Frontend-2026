<script setup>
import { useToast } from '@/composables/useToast';

const { toasts, dismiss } = useToast();
</script>

<template>
  <div class="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
    <div v-for="t in toasts" :key="t.id" class="toast show" :class="`text-bg-${t.type}`" role="status">
      <div class="d-flex">
        <div class="toast-body">{{ t.message }}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Закрыть" @click="dismiss(t.id)" />
      </div>
    </div>
  </div>
</template>
