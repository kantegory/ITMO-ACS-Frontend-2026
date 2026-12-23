<template>
  <div
    ref="modal"
    class="modal fade"
    :id="id"
    tabindex="-1"
    :aria-labelledby="`${id}Label`"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title fs-5" :id="`${id}Label`">{{ title }}</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Закрыть"></button>
        </div>

        <div class="modal-body">
          <slot />
        </div>

        <div class="modal-footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Modal } from 'bootstrap'

export default {
  name: 'BaseModal',

  props: {
    id: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    }
  },

  mounted() {
    this.modal = new Modal(this.$refs.modal)
  },

  beforeUnmount() {
    this.modal.dispose()
  },

  methods: {
    show() {
      this.modal.show()
    },

    hide() {
      return new Promise((resolve) => {
        this.$refs.modal.addEventListener('hidden.bs.modal', resolve, { once: true })
        this.modal.hide()
      })
    }
  }
}
</script>
