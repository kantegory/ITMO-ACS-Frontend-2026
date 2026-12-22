<script setup>
import {delta} from '../../../shared/client.js'
defineProps({a:Object,b:Object})
</script>
<template>
  <section class="panel mt-4" aria-live="polite">
    <h2>{{ b.name }} относительно {{ a.name }}</h2>
    <div class="row g-2 mt-1">
      <div class="col-sm-6">Точность <b :class="{gain:b.quality>a.quality}">{{ delta(a.quality,b.quality) }} п. п.</b></div>
      <div class="col-sm-6">Время ответа <b :class="{gain:b.latency<a.latency}">{{ delta(a.latency,b.latency) }} мс</b></div>
    </div>
    <p class="mb-0 mt-2">Чем выше точность и меньше время ответа, тем лучше.</p>
  </section>
</template>
