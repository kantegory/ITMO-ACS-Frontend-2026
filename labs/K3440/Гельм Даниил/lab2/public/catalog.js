const filters = document.querySelector('#filters');
const cuisine = document.querySelector('#cuisine');
const district = document.querySelector('#district');
const price = document.querySelector('#price');
const list = document.querySelector('#restaurants');
const resultsStatus = document.querySelector('#results-status');

const catalogError = document.querySelector('#catalog-error');
let requestNumber = 0;

function showRestaurants(found) {
  list.innerHTML = '';
  for (const restaurant of found) {
    list.innerHTML += `
      <div class="col-md-6 col-lg-4">
        <article class="card h-100">
          <img class="card-img-top" src="${restaurant.photo}" alt="${restaurant.alt}">
          <div class="card-body d-flex flex-column">
            <h3 class="h5 card-title">${restaurant.name}</h3>
            <p class="text-body-secondary mb-2">${restaurant.cuisine} · ${restaurant.district}</p>
            <p class="mb-1">${restaurant.address}</p>
            <p class="mb-3">Средний чек ${rubles(restaurant.price)}</p>
            <a class="btn btn-primary align-self-start mt-auto" href="restaurant.html?id=${restaurant.id}" aria-label="Подробнее о ресторане: ${restaurant.name}">Подробнее</a>
          </div>
        </article>
      </div>`;
  }
  resultsStatus.textContent = found.length
    ? 'Найдено ресторанов: ' + found.length
    : 'По этим фильтрам ничего не нашлось.';
}

async function loadRestaurants() {
  const request = ++requestNumber;
  const query = new URLSearchParams();
  if (cuisine.value) query.set('cuisine', cuisine.value);
  if (district.value) query.set('district', district.value);
  if (price.value) query.set('price_lte', price.value);

  catalogError.hidden = true;
  resultsStatus.textContent = 'Загрузка ресторанов…';
  try {
    const found = await api('/restaurants?' + query);
    if (request === requestNumber) showRestaurants(found);
  } catch {
    if (request !== requestNumber) return;
    list.innerHTML = '';
    resultsStatus.textContent = '';
    catalogError.hidden = false;
  }
}

filters.addEventListener('change', loadRestaurants);
filters.addEventListener('reset', function () {
  setTimeout(loadRestaurants, 0);
});

loadRestaurants();
