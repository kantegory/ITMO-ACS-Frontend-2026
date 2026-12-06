<script setup>
import { onMounted, ref } from 'vue';

const props = defineProps({ title: String, description: String, busy: Boolean });
const emit = defineEmits(['close']);
const dialog = ref(null);

function close() {
  dialog.value.close();
}
function cancel(event) {
  if (props.busy) event.preventDefault();
}

onMounted(() => dialog.value.showModal());
</script>

<template>
  <dialog
    ref="dialog"
    class="booking-dialog rounded-3 shadow"
    aria-labelledby="dialog-title"
    :aria-describedby="description ? 'dialog-description' : undefined"
    :aria-busy="busy"
    @cancel="cancel"
    @close="emit('close')"
  >
    <div class="d-flex justify-content-between align-items-center gap-3 mb-3">
      <h2 id="dialog-title" class="h3 mb-0">{{ title }}</h2>
      <button class="btn-close" type="button" aria-label="Закрыть" :disabled="busy" @click="close">
        <svg width="16" height="16" aria-hidden="true" focusable="false">
          <use :href="'/images/icons.svg#close'" />
        </svg>
      </button>
    </div>
    <p v-if="description" id="dialog-description">{{ description }}</p>
    <slot />
    <div class="d-flex justify-content-end flex-wrap gap-2 mt-3">
      <slot name="footer" :close="close" />
    </div>
  </dialog>
</template>
