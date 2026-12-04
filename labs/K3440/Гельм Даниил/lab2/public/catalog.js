const filters = document.querySelector('#filters');
const cuisine = document.querySelector('#cuisine');
const district = document.querySelector('#district');
const price = document.querySelector('#price');
const list = document.querySelector('#restaurants');
const resultsStatus = document.querySelector('#results-status');

let restaurants = [];

function showRestaurants() {
  const found = restaurants.filter(function (restaurant) {
    return (!cuisine.value || restaurant.cuisine === cuisine.value)
      && (!district.value || restaurant.district === district.value)
      && (!price.value || restaurant.price <= Number(price.value));
  });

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

filters.addEventListener('change', showRestaurants);
filters.addEventListener('reset', function () {
  setTimeout(showRestaurants, 0);
});

async function loadRestaurants() {
  try {
    restaurants = await api('/restaurants');
    showRestaurants();
  } catch {
    resultsStatus.textContent = '';
    document.querySelector('#catalog-error').hidden = false;
  }
}

loadRestaurants();
