// Поиск ресторанов через API.
// Все фильтры и сортировку выполняет сервер (server.js + json-server): клиент только переводит
// состояние формы в параметры запроса и рисует то, что пришло.

const filtersForm = document.querySelector('#filtersForm');
const list = document.querySelector('#restaurantsList');
const resultsCount = document.querySelector('#resultsCount');
const emptyState = document.querySelector('#emptyState');
const activeBadge = document.querySelector('#activeFiltersBadge');

let lastRequest = 0;
let debounceTimer;

// Сортировка из выпадающего списка → поле и направление для json-server (_sort, _order).
// rating и reviewsCount хранятся в ресторане, их пересчитывает сервер после каждого отзыва
const SORTS = {
  rating: ['rating', 'desc'],
  reviews: ['reviewsCount', 'desc'],
  'price-asc': ['avgCheck', 'asc'],
  'price-desc': ['avgCheck', 'desc'],
};

function checkboxesHtml(items, name, switches = false) {
  return items.map((item) => `
    <div class="form-check${switches ? ' form-switch' : ''}">
      <input class="form-check-input" id="${name}-${item.id}" name="${name}" type="checkbox" value="${item.id}"${switches ? ' role="switch"' : ''}>
      <label class="form-check-label" for="${name}-${item.id}">${escapeHtml(item.name)}</label>
    </div>`).join('');
}

// Справочники для фильтров тоже приходят из API
async function renderFilterOptions() {
  const [cuisines, districts, features] = await Promise.all([
    api.get('/cuisines'),
    api.get('/districts'),
    api.get('/features'),
  ]);

  document.querySelector('#cuisineFilters').innerHTML = checkboxesHtml(cuisines, 'cuisine');
  document.querySelector('#featureFilters').innerHTML = checkboxesHtml(features, 'feature', true);
  document.querySelector('#filterDistrict').insertAdjacentHTML('beforeend',
    districts.map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`).join(''));
  document.querySelectorAll('[aria-busy]').forEach((el) => el.removeAttribute('aria-busy'));
}

function readFilters() {
  const data = new FormData(filtersForm);
  return {
    q: (data.get('q') ?? '').trim(),
    cuisines: data.getAll('cuisine'),
    district: data.get('district') ?? '',
    prices: data.getAll('price'),
    rating: Number(data.get('rating') ?? 0),
    features: data.getAll('feature'),
    sort: data.get('sort') ?? 'rating',
  };
}

// Каждый фильтр — параметр запроса к GET /restaurants:
//   q — полнотекстовый поиск, cuisineId / districtId / priceLevel — точное совпадение
//   (несколько значений одного параметра — «ИЛИ»), rating_gte — рейтинг не ниже,
//   feature — особенности (все выбранные сразу, обрабатывает server.js), _sort/_order — сортировка
function buildQuery(filters) {
  const params = new URLSearchParams({ _expand: 'cuisine' });
  params.append('_expand', 'district');

  if (filters.q) params.set('q', filters.q);
  filters.cuisines.forEach((id) => params.append('cuisineId', id));
  if (filters.district) params.set('districtId', filters.district);
  filters.prices.forEach((level) => params.append('priceLevel', level));
  if (filters.rating) params.set('rating_gte', filters.rating);
  filters.features.forEach((id) => params.append('feature', id));

  const [field, order] = SORTS[filters.sort] ?? SORTS.rating;
  params.set('_sort', field);
  params.set('_order', order);
  return params;
}

// Текущие фильтры попадают в адресную строку — ссылкой на поиск можно поделиться
function syncUrl(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  filters.cuisines.forEach((id) => params.append('cuisine', id));
  if (filters.district) params.set('district', filters.district);
  filters.prices.forEach((level) => params.append('price', level));
  if (filters.rating) params.set('rating', filters.rating);
  filters.features.forEach((id) => params.append('feature', id));
  if (filters.sort !== 'rating') params.set('sort', filters.sort);

  const query = params.toString();
  history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

function countActive(filters) {
  return filters.cuisines.length + filters.prices.length + filters.features.length
    + (filters.district ? 1 : 0) + (filters.rating ? 1 : 0);
}

async function loadRestaurants() {
  const filters = readFilters();
  const requestId = ++lastRequest;
  syncUrl(filters);

  const active = countActive(filters);
  activeBadge.textContent = active;
  activeBadge.classList.toggle('d-none', active === 0);
  list.setAttribute('aria-busy', 'true');

  try {
    const restaurants = await api.get(`/restaurants?${buildQuery(filters)}`);
    // Пока шёл запрос, пользователь мог поменять фильтры — старый ответ не рисуем
    if (requestId !== lastRequest) return;

    list.innerHTML = restaurants.map((r) => `<div class="col">${restaurantCardHtml(r)}</div>`).join('');
    resultsCount.textContent = restaurants.length;
    emptyState.classList.toggle('d-none', restaurants.length > 0);
  } catch (error) {
    if (requestId !== lastRequest) return;
    list.innerHTML = `<div class="col-12">${errorHtml(error.message)}</div>`;
    resultsCount.textContent = '0';
  } finally {
    if (requestId === lastRequest) list.removeAttribute('aria-busy');
  }
}

// Параметры из адресной строки: форма на главной, плитки кухонь, ссылка на поиск
function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const { elements } = filtersForm;

  if (params.has('q')) elements.q.value = params.get('q');
  if (params.has('district')) elements.district.value = params.get('district');
  if (params.has('sort')) elements.sort.value = params.get('sort');
  if (params.has('rating')) {
    const radio = filtersForm.querySelector(`input[name="rating"][value="${params.get('rating')}"]`);
    if (radio) radio.checked = true;
  }
  [['cuisine', 'cuisine'], ['price', 'price'], ['feature', 'feature']].forEach(([param, name]) => {
    params.getAll(param).forEach((value) => {
      const checkbox = document.querySelector(`#${name}-${CSS.escape(value)}`);
      if (checkbox) checkbox.checked = true;
    });
  });
}

// Поиск и сортировка вынесены из формы в тулбар и привязаны к ней атрибутом form,
// поэтому их события не всплывают до формы — слушаем весь документ.
document.addEventListener('input', (event) => {
  if (event.target.form !== filtersForm) return;
  clearTimeout(debounceTimer);
  // текстовый поиск ждёт, пока пользователь допечатает, остальные фильтры — сразу
  debounceTimer = setTimeout(loadRestaurants, event.target.type === 'search' ? 350 : 0);
});
filtersForm.addEventListener('submit', (event) => event.preventDefault());
// Во время события reset значения ещё старые, поэтому пересчитываем на следующем тике
filtersForm.addEventListener('reset', () => setTimeout(loadRestaurants));

list.querySelector('[data-loader]').innerHTML = loaderHtml('Ищем рестораны…');
renderFilterOptions()
  .catch(() => {})
  .finally(() => {
    applyUrlParams();
    loadRestaurants();
  });
