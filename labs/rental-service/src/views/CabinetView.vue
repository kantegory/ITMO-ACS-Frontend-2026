<script setup>
import {computed, onMounted, ref} from 'vue';
import {api, getErrorMessage} from '../composables/useApi';
import {currentUser} from '../composables/useAuth';
import {openChat} from '../composables/useChat';

const rentals = ref([]);
const deals = ref([]);
const properties = ref([]);
const loading = ref(true);
const error = ref('');
const tab = ref('rented');
const propertyById = computed(() => new Map(properties.value.map(item => [Number(item.id), item])));
const activeRentals = kind => rentals.value.filter(item => item.kind === kind && propertyById.value.has(Number(item.propertyId)));

function startChat(property, event) {
  openChat(property, event.currentTarget);
}

onMounted(async () => {
  try {
    const [rentalsResponse, dealsResponse, propertiesResponse] = await Promise.all([
      api.get('/rentals'), api.get('/deals'), api.get('/properties')
    ]);
    rentals.value = rentalsResponse.data;
    deals.value = dealsResponse.data;
    properties.value = propertiesResponse.data;
  } catch (reason) {
    error.value = getErrorMessage(reason);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main id="main-content" class="container cabinet-page" tabindex="-1"><p v-if="loading" class="state-message"
                                                                          role="status">Загрузка кабинета...</p>
    <p v-else-if="error" class="state-message error-message" role="alert">{{ error }}</p>
    <template v-else>
      <div class="card cabinet-welcome">
        <div class="card-body d-flex align-items-center gap-3 flex-wrap">
          <div class="avatar-circle">{{
              (currentUser?.name || currentUser?.email || 'U').charAt(0).toUpperCase()
            }}
          </div>
          <div><h1 class="h4 mb-0">Привет, {{ currentUser?.name || currentUser?.email }}!</h1>
            <p class="text-muted mb-0 small">Управляйте арендой и общением в одном месте</p></div>
        </div>
      </div>
      <div class="row g-4">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body p-2">
              <div class="nav nav-pills flex-column gap-1" role="tablist" aria-label="Разделы личного кабинета">
                <button class="nav-link text-start" :class="{ active: tab === 'rented' }" type="button" role="tab"
                        @click="tab = 'rented'">
                  <svg class="icon" aria-hidden="true">
                    <use href="/assets/icons.svg#house-door"></use>
                  </svg>
                  Арендованные
                </button>
                <button class="nav-link text-start" :class="{ active: tab === 'renting' }" type="button" role="tab"
                        @click="tab = 'renting'">
                  <svg class="icon" aria-hidden="true">
                    <use href="/assets/icons.svg#key"></use>
                  </svg>
                  Арендующиеся (мои объекты)
                </button>
                <button class="nav-link text-start" :class="{ active: tab === 'history' }" type="button" role="tab"
                        @click="tab = 'history'">
                  <svg class="icon" aria-hidden="true">
                    <use href="/assets/icons.svg#clock-history"></use>
                  </svg>
                  История сделок
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-9">
          <section v-if="tab === 'rented' || tab === 'renting'" class="row g-3">
            <article v-for="rental in activeRentals(tab)" :key="rental.id" class="col-12">
              <div class="card border-0 shadow-sm rental-card">
                <div class="card-body">
                  <div class="d-flex justify-content-between gap-2"><h2 class="h6 mb-1">
                    {{ propertyById.get(Number(rental.propertyId)).title }}</h2><span class="badge"
                                                                                      :class="rental.kind === 'rented' ? 'text-bg-success' : 'text-bg-warning'">{{
                      rental.kind === 'rented' ? 'Активна' : 'Сдаётся'
                    }}</span></div>
                  <p class="text-muted small mb-2">{{ propertyById.get(Number(rental.propertyId)).city }} •
                    {{ rental.details }}</p>
                  <p class="price-tag mb-2">{{
                      propertyById.get(Number(rental.propertyId)).price.toLocaleString('ru-RU')
                    }} ₽/мес</p>
                  <div class="d-flex gap-2">
                    <RouterLink class="btn btn-sm btn-outline-primary" :to="`/properties/${rental.propertyId}`">Открыть
                      объект
                    </RouterLink>
                    <button class="btn btn-sm btn-primary" type="button" aria-haspopup="dialog"
                            @click="startChat(propertyById.get(Number(rental.propertyId)), $event)">
                      <svg class="icon" aria-hidden="true">
                        <use href="/assets/icons.svg#chat"></use>
                      </svg>
                      Чат
                    </button>
                  </div>
                </div>
              </div>
            </article>
            <p v-if="!activeRentals(tab).length" class="text-muted">Пока нет объектов.</p></section>
          <div v-else class="card border-0 shadow-sm table-wrap">
            <div class="card-body p-0">
              <table class="table table-hover mb-0 align-middle">
                <caption class="visually-hidden">История сделок пользователя</caption>
                <thead>
                <tr>
                  <th scope="col">Дата</th>
                  <th scope="col">Объект</th>
                  <th scope="col">Сумма</th>
                  <th scope="col">Статус</th>
                </tr>
                </thead>
                <tbody>
                <tr v-for="deal in deals" :key="deal.id">
                  <td>{{ deal.date }}</td>
                  <td>{{ propertyById.get(Number(deal.propertyId))?.title || 'Объект недоступен' }}</td>
                  <td>{{ Number(deal.amount).toLocaleString('ru-RU') }} ₽</td>
                  <td>{{ deal.status }}</td>
                </tr>
                <tr v-if="!deals.length">
                  <td colspan="4" class="text-muted">Пока нет сделок.</td>
                </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </template>
  </main>
</template>
