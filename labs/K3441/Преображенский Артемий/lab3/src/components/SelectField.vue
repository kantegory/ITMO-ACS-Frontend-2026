<template>
  <div class="select-field">
    <slot />
    <svg class="select-arrow" width="16" height="12" aria-hidden="true" focusable="false">
      <use :href="'/images/icons.svg#chevron-down'" />
    </svg>
  </div>
</template>
