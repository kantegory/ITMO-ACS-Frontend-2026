<template>
  <div class="card mb-3">
    <div class="card-body">
      <h3 class="h6 card-title">{{ review.author }}, оценка {{ review.rating }}</h3>
      <p class="card-text">{{ review.comment }}</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ReviewCard',

  props: {
    review: {
      type: Object,
      required: true
    }
  }
}
</script>
