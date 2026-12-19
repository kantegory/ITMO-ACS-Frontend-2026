<script setup>
defineProps({
  id: String, label: String, type: { type: String, default: 'text' },
  autocomplete: String, optional: Boolean, hint: String, error: String
})
const value = defineModel({ type: String, default: '' })
</script>

<template>
  <div class="mb-3">
    <label class="form-label" :for="id">
      {{ label }} <span v-if="!optional" class="required-mark" aria-hidden="true">*</span>
    </label>
    <input :id="id" v-model="value" class="form-control" :class="{ 'is-invalid': error }"
      :type="type" :autocomplete="autocomplete" :required="!optional" :aria-invalid="!!error"
      :aria-describedby="error || hint ? id + '-info' : undefined" />
    <div v-if="hint || error" :id="id + '-info'" :class="error ? 'invalid-feedback' : 'form-text'">
      {{ error || hint }}
    </div>
  </div>
</template>
