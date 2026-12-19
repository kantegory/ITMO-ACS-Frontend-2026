<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
});
</script>

<template>
  <div class="container py-5">
    <div class="card auth-card mx-auto shadow-sm">
      <div class="card-body p-4">
        <h1 class="h3 mb-1">{{ title }}</h1>
        <p v-if="subtitle" class="text-muted-tb mb-4">{{ subtitle }}</p>
        <slot />
        <div class="text-center mt-3">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>
