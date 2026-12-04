const restaurantId = new URLSearchParams(location.search).get('id');

function showRestaurant(restaurant) {
  const article = document.querySelector('#restaurant');
  const session = currentSession();
  document.title = restaurant.name + ' — Столик';

  article.innerHTML = `
    <div class="row g-4 align-items-center">
      <div class="col-md-6">
        <img class="img-fluid rounded" src="${restaurant.photo}" alt="${restaurant.alt}">
      </div>
      <div class="col-md-6">
        <h1>${restaurant.name}</h1>
        <p class="text-body-secondary">${restaurant.cuisine} · ${restaurant.district}</p>
        <p>${restaurant.description}</p>
        <p class="mb-2">${restaurant.address}</p>
        <p class="mb-2">Ежедневно с 12:00 до 22:00</p>
        <p class="mb-3">Средний чек ${rubles(restaurant.price)}</p>
        ${session
          ? '<button class="btn btn-primary" type="button" data-bs-toggle="modal" data-bs-target="#booking-modal">Забронировать столик</button>'
          : `<a class="btn btn-primary" href="login.html?restaurant=${restaurant.id}">Войти для бронирования</a>`}
      </div>
    </div>
    <div class="row g-4 mt-2">
      <section class="col-md-6">
        <h2 class="h4">Меню</h2>
        <ul class="list-group" id="menu"></ul>
      </section>
      <section class="col-md-6">
        <h2 class="h4">Отзывы</h2>
        <blockquote class="bg-white border rounded-3 p-3 mb-0">«${restaurant.review}»</blockquote>
      </section>
    </div>`;

  const menu = document.querySelector('#menu');
  for (const [dish, price] of restaurant.menu) {
    menu.innerHTML += `
      <li class="list-group-item d-flex justify-content-between gap-3">
        <span>${dish}</span><span class="text-nowrap">${rubles(price)}</span>
      </li>`;
  }
  article.hidden = false;

  if (session) {
    const bookingForm = document.querySelector('#booking-form');
    const date = document.querySelector('#date');
    const today = new Date();
    date.min = today.toLocaleDateString('sv-SE');
    date.value = date.min;
    document.querySelector('#booking-modal').addEventListener('shown.bs.modal', function () {
      date.focus();
    });

    bookingForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      const time = document.querySelector('#time').value;
      const guests = Number(document.querySelector('#guests').value);
      const error = document.querySelector('#booking-error');

      if (new Date(date.value + 'T' + time) <= new Date()) {
        error.textContent = 'Выберите время в будущем.';
        error.hidden = false;
        return;
      }

      const submit = bookingForm.querySelector('button[type="submit"]');
      submit.disabled = true;
      error.hidden = true;
      try {
        await api('/bookings', {
          restaurantId: restaurant.id,
          date: date.value,
          time,
          guests,
        });
        location.href = 'profile.html';
      } catch (requestError) {
        if (requestError.status === 401) {
          location.href = 'login.html?restaurant=' + restaurant.id;
          return;
        }
        error.textContent = 'Не удалось сохранить бронь. Попробуйте ещё раз.';
        error.hidden = false;
        submit.disabled = false;
      }
    });
  }
}

async function loadRestaurant() {
  const missing = document.querySelector('#missing');
  if (!restaurantId) {
    missing.hidden = false;
    return;
  }
  try {
    const restaurant = await api('/restaurants/' + encodeURIComponent(restaurantId));
    showRestaurant(restaurant);
  } catch (error) {
    if (error.status === 404) {
      missing.hidden = false;
    } else {
      document.querySelector('#restaurant-error').hidden = false;
    }
  }
}

loadRestaurant();
