<script setup>
import { computed } from 'vue';
import { useFormat } from '@/composables/useFormat';
import SvgIcon from './SvgIcon.vue';

const props = defineProps({ user: { type: Object, required: true } });
const emit = defineEmits(['edit', 'logout']);
const { formatDate } = useFormat();

const initial = computed(() => (props.user.name || props.user.email)[0].toUpperCase());
</script>

<template>
  <div class="card text-center shadow-sm">
    <div class="card-body">
      <div class="avatar mx-auto mb-3" aria-hidden="true">{{ initial }}</div>
      <h2 class="h4 mb-0">{{ user.name || 'Без имени' }}</h2>
      <p class="text-muted-tb">{{ user.email }}</p>
      <dl class="list-group list-group-flush text-start mb-3">
        <div class="list-group-item bg-transparent d-flex justify-content-between">
          <dt class="fw-normal">Телефон</dt><dd class="mb-0">{{ user.phone || '—' }}</dd>
        </div>
        <div class="list-group-item bg-transparent d-flex justify-content-between">
          <dt class="fw-normal">С нами с</dt><dd class="mb-0">{{ user.createdAt ? formatDate(user.createdAt) : '—' }}</dd>
        </div>
      </dl>
      <div class="d-grid gap-2">
        <button class="btn btn-outline-secondary" type="button" @click="emit('edit')">Редактировать профиль</button>
        <button class="btn btn-link text-danger" type="button" @click="emit('logout')"><SvgIcon name="logout" /> Выйти</button>
      </div>
    </div>
  </div>
</template>
