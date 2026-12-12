<script setup>
import { computed, ref, watch } from 'vue';
import VisitCard from './components/VisitCard.vue';
import VisitForm from './components/VisitForm.vue';

const storageKey = 'za-stolom:visit-notes';
const starterVisits = [
  { id: 'osteria', name: 'Остерия 19', note: 'Домашняя паста и столик у окна.', visited: false },
  { id: 'more', name: 'Море на углу', note: 'Устричный бар на Петроградской стороне.', visited: false },
  { id: 'sad', name: 'Сад и соль', note: 'Веранда и сезонное меню на Васильевском.', visited: true },
];

function initialVisits() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    // Если браузер ограничивает доступ к хранилищу, список работает до перезагрузки.
  }
  return starterVisits;
}

const visits = ref(initialVisits());
const filter = ref('all');
const message = ref('');
const filters = [
  { value: 'all', label: 'Все' },
  { value: 'planned', label: 'В планах' },
  { value: 'visited', label: 'Посещённые' },
];
const shown = computed(() => visits.value.filter(visit => filter.value === 'all' || visit.visited === (filter.value === 'visited')));

watch(visits, items => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Продолжаем работать со списком в памяти.
  }
}, { deep: true });

function addVisit(details) {
  visits.value.unshift({ id: crypto.randomUUID(), ...details, visited: false });
  if (filter.value === 'visited') filter.value = 'planned';
  message.value = 'Добавлено: ' + details.name;
}

function toggleVisit(id) {
  const visit = visits.value.find(item => item.id === id);
  visit.visited = !visit.visited;
  message.value = visit.name + (visit.visited ? ' — отмечен как посещённый.' : ' — возвращён в планы.');
}
</script>

<template>
  <header class="masthead">
    <div class="shell">
      <h1>Список ресторанов</h1>
      <p>Сохраняйте места, куда хотите сходить, и отмечайте свои визиты.</p>
    </div>
  </header>
  <main class="shell layout">
    <VisitForm @add="addVisit" />
    <section aria-labelledby="list-title">
      <div class="list-heading">
        <h2 id="list-title">Мои рестораны</h2>
        <div class="filters" role="group" aria-label="Фильтр по визитам">
          <button v-for="option in filters" :key="option.value" type="button" :aria-pressed="filter === option.value"
                  @click="filter = option.value">{{ option.label }}</button>
        </div>
      </div>
      <p class="status" role="status">{{ message }}</p>
      <ul v-if="shown.length" class="visit-list" role="list">
        <li v-for="visit in shown" :key="visit.id"><VisitCard :visit="visit" @toggle="toggleVisit" /></li>
      </ul>
      <p v-else class="panel empty">В этой категории пока нет ресторанов.</p>
    </section>
  </main>
</template>
