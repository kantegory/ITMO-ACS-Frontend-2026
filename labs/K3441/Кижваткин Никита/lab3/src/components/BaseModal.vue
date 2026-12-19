<script setup>
import { nextTick, ref, useId, watch } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  size: { type: String, default: '' },
});
const open = defineModel({ type: Boolean, default: false });

const titleId = useId();
const dialog = ref(null);
let lastFocused = null;

// Фокус переносим в окно при открытии и возвращаем обратно при закрытии.
watch(open, async (value) => {
  document.body.classList.toggle('modal-open', value);
  if (value) {
    lastFocused = document.activeElement;
    await nextTick();
    dialog.value?.querySelector('input, select, textarea, button:not(.btn-close)')?.focus();
  } else {
    lastFocused?.focus();
  }
});
</script>

<template>
  <Teleport to="body">
    <template v-if="open">
      <div
        class="modal d-block"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @click.self="open = false"
        @keydown.esc="open = false"
      >
        <div ref="dialog" class="modal-dialog modal-dialog-centered" :class="props.size && `modal-${props.size}`">
          <div class="modal-content">
            <div class="modal-header">
              <h2 :id="titleId" class="modal-title h5">{{ title }}</h2>
              <button type="button" class="btn-close" aria-label="Закрыть" @click="open = false" />
            </div>
            <slot :close="() => (open = false)" />
          </div>
        </div>
      </div>
      <div class="modal-backdrop show" />
    </template>
  </Teleport>
</template>
