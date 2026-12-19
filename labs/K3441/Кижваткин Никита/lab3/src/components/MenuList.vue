<script setup>
defineProps({ items: { type: Array, required: true } });
</script>

<template>
  <ul class="list-unstyled mb-0">
    <li v-for="item in items" :key="item.id" class="menu-item d-flex justify-content-between py-2">
      <div>
        <strong>{{ item.name }}</strong>
        <div class="small text-muted-tb">{{ item.description }}</div>
      </div>
      <span class="fw-semibold text-nowrap">{{ item.price }} ₽</span>
    </li>
  </ul>
</template>
