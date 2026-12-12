<script setup>
defineProps({
  name: {
    type: String,
    required: true
  }
})
</script>

<template>
  <svg class="ui-icon" aria-hidden="true" focusable="false">
    <use :href="`/images/icons.svg#icon-${name}`"></use>
  </svg>
</template>
