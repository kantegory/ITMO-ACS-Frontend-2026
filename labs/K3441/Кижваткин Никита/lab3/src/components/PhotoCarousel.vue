<script setup>
import { ref } from 'vue';
import RestaurantCover from './RestaurantCover.vue';

const props = defineProps({ photos: { type: Array, required: true } });
const index = ref(0);

function go(step) {
  index.value = (index.value + step + props.photos.length) % props.photos.length;
}
</script>

<template>
  <div class="carousel slide rounded-4 overflow-hidden mb-4" aria-roledescription="карусель" aria-label="Фотографии ресторана">
    <div class="carousel-inner">
      <div
        v-for="(photo, i) in photos"
        :key="i"
        class="carousel-item"
        :class="{ active: i === index }"
        role="group"
        :aria-label="`Фото ${i + 1} из ${photos.length}`"
      >
        <RestaurantCover :cuisine="photo" large />
      </div>
    </div>
    <template v-if="photos.length > 1">
      <button class="carousel-control-prev" type="button" @click="go(-1)">
        <span class="carousel-control-prev-icon" aria-hidden="true" /><span class="visually-hidden">Предыдущее фото</span>
      </button>
      <button class="carousel-control-next" type="button" @click="go(1)">
        <span class="carousel-control-next-icon" aria-hidden="true" /><span class="visually-hidden">Следующее фото</span>
      </button>
      <div class="carousel-indicators">
        <button
          v-for="(_, i) in photos"
          :key="i"
          type="button"
          :class="{ active: i === index }"
          :aria-current="i === index"
          :aria-label="`Фото ${i + 1}`"
          @click="index = i"
        />
      </div>
    </template>
  </div>
</template>
