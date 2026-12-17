<script setup>
defineProps({
  modelValue: [String, Number],
  name: String,
  label: String,
  type: { type: String, default: "text" },
  required: Boolean,
  min: [Number, String],
  minlength: [Number, String],
  autocomplete: String,
});
defineEmits(["update:modelValue"]);
</script>
<template>
  <label class="field" :for="name"
    ><span>{{ label }}</span>
    <textarea
      v-if="type === 'textarea'"
      :id="name"
      :name="name"
      :value="modelValue"
      :required="required"
      rows="4"
      @input="$emit('update:modelValue', $event.target.value)"
    ></textarea>
    <input
      v-else
      :id="name"
      :name="name"
      :type="type"
      :value="modelValue"
      :required="required"
      :min="min"
      :minlength="minlength"
      :autocomplete="autocomplete"
      @input="
        $emit(
          'update:modelValue',
          type === 'number' ? $event.target.valueAsNumber : $event.target.value,
        )
      "
    />
  </label>
</template>
