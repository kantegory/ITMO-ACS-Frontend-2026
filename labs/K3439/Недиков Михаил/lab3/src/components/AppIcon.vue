<script setup>
defineProps({ name: { type: String, required: true } });

const paths = {
  cutlery: 'M3 2v7a3 3 0 0 0 6 0V2M6 2v20M17 2c-2 2-4 5-4 9h4m0-9v20',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z',
  user: 'M5 21v-2a7 5 0 0 1 14 0v2',
  right: 'M4 12h15m-6-6 6 6-6 6',
  left: 'M20 12H5m6 6-6-6 6-6',
  search: 'm16 16 4 4',
  card: 'M4 9h16m-5 5h3',
  time: 'M12 7v5l3 2',
  calendar: 'M16 3v4M8 3v4M3 10h18',
};
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
    <circle v-if="name === 'pin'" cx="12" cy="10" r="2.5" />
    <circle v-if="name === 'user'" cx="12" cy="8" r="3.5" />
    <circle v-if="name === 'search'" cx="11" cy="11" r="6" />
    <circle v-if="name === 'time'" cx="12" cy="12" r="9" />
    <rect v-if="name === 'card'" x="3" y="6" width="18" height="13" rx="2" />
    <rect v-if="name === 'calendar'" x="3" y="5" width="18" height="16" rx="2" />
  </svg>
</template>
