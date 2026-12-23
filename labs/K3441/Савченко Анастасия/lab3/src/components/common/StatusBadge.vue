<template>
  <span class="badge" :class="badge.className">{{ badge.text }}</span>
</template>

<script>
const statuses = {
  pending: { text: 'ожидает', className: 'text-bg-warning' },
  confirmed: { text: 'подтверждена', className: 'text-bg-success' },
  cancelled: { text: 'отменена', className: 'text-bg-secondary' }
}

export default {
  name: 'StatusBadge',

  props: {
    status: {
      type: String,
      required: true
    }
  },

  computed: {
    badge() {
      return statuses[this.status]
    }
  }
}
</script>
