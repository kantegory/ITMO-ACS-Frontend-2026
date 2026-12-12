<script setup>
defineProps({ visit: { type: Object, required: true } });
defineEmits(['toggle']);
</script>

<template>
  <article class="visit-card panel">
    <div>
      <h3>{{ visit.name }}</h3>
      <p v-if="visit.note">{{ visit.note }}</p>
    </div>
    <label class="visited">
      <input type="checkbox" :checked="visit.visited" :aria-label="'Посетил ресторан «' + visit.name + '»'"
             @change="$emit('toggle', visit.id)">
      Посетил
    </label>
  </article>
</template>
