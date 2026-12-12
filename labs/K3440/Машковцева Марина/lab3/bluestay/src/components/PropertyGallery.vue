<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  images: {
    type: Array,
    required: true
  },
  title: {
    type: String,
    required: true
  }
})

const activeIndex = ref(0)

watch(() => props.images, () => {
  activeIndex.value = 0
})

function previousImage() {
  activeIndex.value =
    (activeIndex.value - 1 + props.images.length) %
    props.images.length
}

function nextImage() {
  activeIndex.value =
    (activeIndex.value + 1) % props.images.length
}
</script>

<template>
  <div v-if="images.length" class="property-gallery mb-4">
    <div class="position-relative">
      <img
        :src="`/${images[activeIndex]}`"
        :alt="`${title}: фотография ${activeIndex + 1}`"
        class="gallery-main-image"
      />

      <template v-if="images.length > 1">
        <button
          type="button"
          class="carousel-control-prev"
          aria-label="Предыдущая фотография"
          @click="previousImage"
        >
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        </button>

        <button
          type="button"
          class="carousel-control-next"
          aria-label="Следующая фотография"
          @click="nextImage"
        >
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
        </button>
      </template>
    </div>

    <div class="d-flex gap-2 mt-3">
      <button
        v-for="(image, index) in images"
        :key="image"
        type="button"
        class="gallery-thumbnail"
        :class="{ 'selected-thumbnail': activeIndex === index }"
        :aria-label="`Показать фотографию ${index + 1}`"
        :aria-pressed="activeIndex === index"
        @click="activeIndex = index"
      >
        <img :src="`/${image}`" alt="" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.gallery-main-image {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 12px;
}

.gallery-thumbnail {
  width: 100px;
  padding: 3px;
  border: 2px solid transparent;
  border-radius: 8px;
  background: transparent;
}

.gallery-thumbnail img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 4px;
}

.selected-thumbnail {
  border-color: currentColor;
}
</style>
