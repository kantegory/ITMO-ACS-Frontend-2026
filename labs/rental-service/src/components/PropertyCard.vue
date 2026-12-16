<script setup>
defineProps({property: {type: Object, required: true}});
</script>

<template>
  <article class="property-card">
    <RouterLink :to="`/properties/${property.id}`" class="property-image-link"
                :aria-label="`Подробнее: ${property.title}`">
      <img class="property-image" :src="property.img" :alt="property.title" loading="lazy" decoding="async">
    </RouterLink>
    <div class="property-card-body">
      <p class="property-location">
        <svg class="icon" aria-hidden="true">
          <use href="/assets/icons.svg#geo-alt"></use>
        </svg>
        {{ property.city }} • {{ property.rooms }} комн. • {{ property.area }} м²
      </p>
      <h3>
        <RouterLink :to="`/properties/${property.id}`">{{ property.title }}</RouterLink>
      </h3>
      <div class="property-card-bottom"><span class="price-tag">{{
          property.price.toLocaleString('ru-RU')
        }} ₽/мес</span>
        <RouterLink class="btn btn-sm btn-outline-primary" :to="`/properties/${property.id}`"
                    :aria-label="`Подробнее: ${property.title}`">Подробнее
        </RouterLink>
      </div>
    </div>
  </article>
</template>
