import { restaurantsApi } from '../api.js';
import {
  CUISINES, alertHtml, cover, escapeHtml, icon, initLayout, plural, priceLevel,
} from '../common.js';

initLayout();

const filtersForm = document.getElementById('filters-form');
const searchForm = document.getElementById('search-form');
const results = document.getElementById('results');
const title = document.getElementById('results-title');

document.getElementById('cuisine-list').insertAdjacentHTML('beforeend', Object.entries(CUISINES)
  .map(([value, label]) => `
    <div class="form-check">
      <input class="form-check-input" type="checkbox" name="cuisine" value="${value}" id="c-${value}">
      <label class="form-check-label" for="c-${value}">${label}</label>
    </div>`).join(''));

// Фильтры хранятся в адресной строке, чтобы результатом поиска можно было поделиться.
function readFilters() {
  const data = new FormData(filtersForm);
  return {
    q: document.getElementById('q').value.trim(),
    cuisines: data.getAll('cuisine'),
    city: data.get('city'),
    price: data.get('price'),
    sort: data.get('sort'),
  };
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  document.getElementById('q').value = params.get('q') ?? '';
  params.getAll('cuisine').forEach((c) => {
    const box = document.getElementById(`c-${c}`);
    if (box) box.checked = true;
  });
  document.getElementById('city').value = params.get('city') ?? '';
  const price = document.querySelector(`input[name="price"][value="${params.get('price') ?? ''}"]`);
  if (price) price.checked = true;
  if (params.get('sort')) document.getElementById('sort').value = params.get('sort');
}

function syncUrl(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  filters.cuisines.forEach((c) => params.append('cuisine', c));
  if (filters.city) params.set('city', filters.city);
  if (filters.price) params.set('price', filters.price);
  if (filters.sort !== 'rating:desc') params.set('sort', filters.sort);
  history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
}

function card(r) {
  return `
    <div class="col">
      <article class="card h-100 restaurant-card">
        <div class="card-img-top overflow-hidden">${cover(r.cuisine)}</div>
        <div class="card-body">
          <div class="d-flex justify-content-between gap-2">
            <h3 class="h5 card-title"><a class="stretched-link text-reset text-decoration-none" href="restaurant.html?id=${r.id}">${escapeHtml(r.name)}</a></h3>
            <span class="rating text-nowrap" aria-label="Рейтинг ${r.rating}">${icon('star')} ${r.rating}</span>
          </div>
          <p class="card-text text-muted-tb mb-2">${escapeHtml(r.description)}</p>
          <p class="small mb-0">${icon('pin')} ${escapeHtml(r.city)}, ${escapeHtml(r.address)}</p>
        </div>
        <div class="card-footer bg-transparent d-flex justify-content-between">
          <span class="badge text-bg-secondary">${CUISINES[r.cuisine] ?? r.cuisine}</span>
          ${priceLevel(r.price_level)}
        </div>
      </article>
    </div>`;
}

let requestId = 0;

async function load() {
  const filters = readFilters();
  syncUrl(filters);
  const current = ++requestId;
  results.setAttribute('aria-busy', 'true');
  try {
    const list = await restaurantsApi.search(filters);
    if (current !== requestId) return; // пришёл ответ на устаревший запрос
    title.textContent = `Найдено: ${list.length} ${plural(list.length, 'ресторан', 'ресторана', 'ресторанов')}`;
    results.innerHTML = list.length
      ? list.map(card).join('')
      : '<div class="col-12"><p class="text-muted-tb">По заданным фильтрам ничего не нашлось.</p></div>';
  } catch (error) {
    title.textContent = 'Ошибка загрузки';
    results.innerHTML = `<div class="col-12">${alertHtml(error.message)}</div>`;
  } finally {
    results.setAttribute('aria-busy', 'false');
  }
}

filtersForm.addEventListener('change', load);
// Сортировка вне формы фильтров (связана атрибутом form), её change до формы не всплывает.
document.getElementById('sort').addEventListener('change', load);
filtersForm.addEventListener('reset', () => setTimeout(load));
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  load();
});

restoreFilters();
load();
