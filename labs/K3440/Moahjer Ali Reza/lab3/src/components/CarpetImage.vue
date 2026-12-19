<script setup>
defineProps({ carpet: Object, large: Boolean })
</script>

<template>
  <div :class="large ? 'carpet-img-big' : 'carpet-img'" role="img"
    :style="{ backgroundColor: carpet.hex }"
    :aria-label="'Ковёр «' + carpet.title + '», цвет: ' + carpet.color"></div>
</template>
