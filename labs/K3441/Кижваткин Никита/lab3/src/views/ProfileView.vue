<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import BaseModal from '@/components/BaseModal.vue';
import ProfileCard from '@/components/ProfileCard.vue';
import ProfileEditForm from '@/components/ProfileEditForm.vue';
import StatCard from '@/components/StatCard.vue';
import SvgIcon from '@/components/SvgIcon.vue';
import { useBookings } from '@/composables/useBookings';
import { useFormat } from '@/composables/useFormat';
import { useToast } from '@/composables/useToast';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const toast = useToast();
const { formatDateTime, plural } = useFormat();
const {
  bookings, upcoming, loading, error, load,
} = useBookings();
const cancelled = computed(() => bookings.value.filter((b) => b.status === 'cancelled').length);

const editOpen = ref(false);

onMounted(async () => {
  await Promise.all([auth.refreshUser().catch(() => {}), load()]);
});

function logout() {
  auth.logout();
  router.push({ name: 'search' });
}

function onSaved() {
  editOpen.value = false;
  toast.show('Профиль сохранён');
}
</script>

<template>
  <div class="container py-4">
    <h1 class="visually-hidden">Личный кабинет</h1>
    <div class="row g-4">
      <aside class="col-lg-4" aria-label="Профиль">
        <!-- После выхода user обнуляется раньше, чем роутер уводит со страницы. -->
        <ProfileCard v-if="auth.user" :user="auth.user" @edit="editOpen = true" @logout="logout" />
      </aside>

      <section class="col-lg-8">
        <div class="row g-3 mb-4">
          <div class="col-sm-4"><StatCard :value="bookings.length" :label="plural(bookings.length, 'бронирование', 'бронирования', 'бронирований')" /></div>
          <div class="col-sm-4"><StatCard :value="upcoming.length" label="предстоящих" /></div>
          <div class="col-sm-4"><StatCard :value="cancelled" label="отменённых" /></div>
        </div>

        <div class="card shadow-sm">
          <div class="card-header bg-transparent d-flex justify-content-between align-items-center">
            <h2 class="h5 mb-0">Ближайшие брони</h2>
            <RouterLink class="small text-accent" :to="{ name: 'bookings' }">Вся история</RouterLink>
          </div>
          <AsyncState :loading="loading" :error="error">
            <ul class="list-group list-group-flush">
              <li v-for="b in upcoming.slice(0, 3)" :key="b.id" class="list-group-item bg-transparent d-flex justify-content-between align-items-center">
                <div>
                  <RouterLink class="fw-semibold text-reset" :to="{ name: 'restaurant', params: { id: b.restaurantId } }">{{ b.restaurantName }}</RouterLink>
                  <div class="small text-muted-tb">
                    <SvgIcon name="calendar" /> {{ formatDateTime(b.startsAt) }} ·
                    <SvgIcon name="users" /> {{ b.guests }} {{ plural(b.guests, 'гость', 'гостя', 'гостей') }}
                  </div>
                </div>
                <span class="badge text-bg-success">Подтверждена</span>
              </li>
              <li v-if="!upcoming.length" class="list-group-item bg-transparent text-muted-tb">
                Нет предстоящих броней. <RouterLink class="text-accent" :to="{ name: 'search' }">Найти ресторан</RouterLink>
              </li>
            </ul>
          </AsyncState>
        </div>
      </section>
    </div>

    <BaseModal v-model="editOpen" title="Редактирование профиля">
      <ProfileEditForm @saved="onSaved" @cancel="editOpen = false" />
    </BaseModal>
  </div>
</template>
