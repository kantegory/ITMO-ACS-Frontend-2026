<script setup>
import { onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import SelectField from '../components/SelectField.vue';
import { api } from '../api.js';
import { useRequest } from '../composables/useRequest.js';
import { imageFallback, moscowDay, photo, validateVisit, visitPayload } from '../visit.js';

const route = useRoute();
const router = useRouter();
const id = String(route.query.restaurant || route.query.id || '');
const { loading, error, errorElement, run } = useRequest();
const visit = reactive({
  date: String(route.query.date || moscowDay(1)),
  start: String(route.query.start || '19:00'),
  end: String(route.query.end || '21:00'),
  guests: Number(route.query.guests || 2),
});
const restaurant = ref(null);
const tables = ref([]);
const searched = ref(false);
const endInput = ref(null);

function load() {
  if (!id) return router.replace('/');
  tables.value = [];
  searched.value = true;
  return run(async () => {
    const problem = validateVisit(visit);
    if (problem) throw new Error(problem);
    const [details, allTables] = await Promise.all([api.restaurant(id), api.tables(id)]);
    restaurant.value = details;
    const payload = visitPayload(visit, id);
    for (const table of allTables) {
      if (
        table.seats_count >= visit.guests &&
        (await api.availability(id, table.id, payload.start_time, payload.end_time))
      )
        tables.value.push(table);
    }
  });
}
function search() {
  const query = { restaurant: id, ...visit };
  if (new URLSearchParams(query).toString() === new URLSearchParams(route.query).toString()) load();
  else router.replace({ query });
}
function changed() {
  tables.value = [];
  searched.value = false;
  error.value = '';
  const { start, end } = visit;
  endInput.value.setCustomValidity(
    start && end && end <= start ? 'Окончание должно быть позже начала.' : '',
  );
}
onMounted(load);
</script>

<template>
  <p v-if="error" ref="errorElement" class="my-4 text-danger" role="alert" tabindex="-1">
    {{ error }}
  </p>
  <button
    v-if="error"
    class="btn btn-outline-primary mb-4"
    type="button"
    :disabled="loading"
    @click="load"
  >
    Повторить
  </button>
  <div class="page-heading">
    <h1>Выбор столика</h1>
    <p v-if="restaurant">Ресторан: {{ restaurant.name }}</p>
  </div>
  <form id="table-search" @submit.prevent="search" @input="changed">
    <div class="date-field">
      <label for="visit-date" class="form-label">Дата посещения</label
      ><input
        id="visit-date"
        v-model="visit.date"
        class="form-control"
        type="date"
        :min="moscowDay()"
        :disabled="loading"
        required
      />
    </div>
    <div>
      <label for="start" class="form-label">Начало</label
      ><input
        id="start"
        v-model="visit.start"
        aria-describedby="visit-help"
        class="form-control"
        type="time"
        min="12:00"
        max="22:00"
        :disabled="loading"
        required
      />
    </div>
    <div>
      <label for="end" class="form-label">Окончание</label
      ><input
        id="end"
        ref="endInput"
        v-model="visit.end"
        aria-describedby="visit-help"
        class="form-control"
        type="time"
        min="12:30"
        max="23:00"
        :disabled="loading"
        required
      />
    </div>
    <div class="guests-field">
      <label for="guests" class="form-label">Гости</label>
      <SelectField>
        <select
          id="guests"
          v-model.number="visit.guests"
          class="form-select"
          :disabled="loading"
          required
        >
          <option v-for="number in 6" :key="number" :value="number">
            {{ number }} {{ number >= 2 && number <= 4 ? 'человека' : 'человек' }}
          </option>
        </select>
      </SelectField>
    </div>
    <button class="btn btn-primary" type="submit" :disabled="loading">Найти столик</button>
  </form>
  <p id="visit-help" class="small mt-3">
    Время московское. Работаем с 12:00 до 23:00. Окончание должно быть позже начала.
  </p>
  <section class="mt-5" aria-labelledby="tables-heading">
    <div class="table-heading">
      <h2 id="tables-heading" class="mb-0">Доступные столы</h2>
      <p class="small mb-0" role="status">
        {{
          loading
            ? 'Проверяем свободные столики...'
            : error
              ? 'Столики не загружены'
              : searched
                ? `Вариантов столиков: ${tables.length}`
                : 'Нажмите «Найти столик», чтобы обновить список'
        }}
      </p>
    </div>
    <div class="row g-4" :aria-busy="loading">
      <div
        v-for="table in loading || error ? [] : tables"
        :key="table.id"
        class="col-md-6 col-xl-4"
      >
        <article class="card table-card h-100">
          <img class="card-img-top" :src="photo(restaurant.photos?.[0])" alt="" @error="imageFallback" />
          <div class="card-body">
            <h3>Столик № {{ table.table_number }}</h3>
            <p class="small mb-2">До {{ table.seats_count }} гостей</p>
            <RouterLink
              class="btn btn-primary"
              :to="{ path: '/booking', query: { restaurant: id, ...visit, table: table.id } }"
              :aria-label="`Забронировать столик № ${table.table_number}`"
              >Забронировать</RouterLink
            >
          </div>
        </article>
      </div>
    </div>
    <p v-if="searched && !loading && !error && !tables.length" class="empty-state">
      На выбранное время столиков нет. Попробуйте другую дату или меньше гостей.
    </p>
  </section>
</template>
