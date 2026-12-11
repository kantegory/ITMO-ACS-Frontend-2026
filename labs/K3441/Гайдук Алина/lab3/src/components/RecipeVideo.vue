<script setup>
import { computed } from 'vue'
import { httpUrl } from '../recipe-fields.js'

const props = defineProps({
  video: {
    type: Object,
    required: true,
  },
  recipeTitle: {
    type: String,
    required: true,
  },
})

const source = computed(() => httpUrl(props.video.source))
const embed = computed(() => httpUrl(props.video.embed))
</script>

<template>
  <section v-if="source || embed" class="surface content-panel mt-4" aria-labelledby="video-title">
    <h2 id="video-title" class="h4 mb-3">Видео</h2>
    <div v-if="embed" class="ratio ratio-16x9 video-frame">
      <iframe
        :src="embed"
        :title="`Видеорецепт «${recipeTitle}»`"
        loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture"
        allowfullscreen
      ></iframe>
    </div>
    <a v-if="source" class="small d-inline-block" :class="{ 'mt-2': embed }" :href="source">
      Открыть видео на сайте автора
    </a>
  </section>
</template>

<style scoped>
.video-frame {
  overflow: hidden;
  border-radius: .5rem;
  background: #18251e;
}

iframe:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -3px;
}
</style>
