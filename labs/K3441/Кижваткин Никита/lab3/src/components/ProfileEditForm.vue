<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const emit = defineEmits(['saved', 'cancel']);
const auth = useAuthStore();
const form = reactive({ name: auth.user.name ?? '', phone: auth.user.phone ?? '' });
const error = ref('');
const saving = ref(false);

async function submit() {
  saving.value = true;
  error.value = '';
  try {
    await auth.updateProfile({ name: form.name.trim(), phone: form.phone.trim() });
    emit('saved');
  } catch (e) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="submit">
    <div class="modal-body">
      <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
      <div class="mb-3">
        <label class="form-label" for="e-name">Имя</label>
        <input id="e-name" v-model="form.name" class="form-control" required autocomplete="name">
      </div>
      <div>
        <label class="form-label" for="e-phone">Телефон</label>
        <input id="e-phone" v-model="form.phone" class="form-control" type="tel" autocomplete="tel">
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline-secondary" @click="emit('cancel')">Отмена</button>
      <button type="submit" class="btn btn-accent" :disabled="saving">Сохранить</button>
    </div>
  </form>
</template>
