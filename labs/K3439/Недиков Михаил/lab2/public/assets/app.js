const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const rating = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1 });
const timeZone = 'Europe/Moscow';
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone });
const localDateFormat = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone });
const restaurantLink = id => 'restaurant.html?id=' + encodeURIComponent(id);
const photoSource = file => 'assets/images/' + encodeURIComponent(file);
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function visitDate(date, time) {
  return new Date(`${date}T${time}:00+03:00`);
}

function formatTime(hour, minute = 0) {
  return [hour, minute].map(value => String(value).padStart(2, '0')).join(':');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => htmlEntities[character]);
}

function showError(element, message) {
  element.textContent = message;
}

async function renderCatalog() {
  const form = document.querySelector('#filters');
  const list = document.querySelector('#restaurant-list');
  const count = document.querySelector('#results-count');
  const reset = document.querySelector('#reset-filters');
  const empty = document.querySelector('#restaurant-empty');
  const priceFilters = {
    low: price => price < 2000,
    middle: price => price >= 2000 && price <= 3000,
    high: price => price > 3000,
  };
  count.textContent = 'Загружаем рестораны…';
  let restaurants;
  try {
    restaurants = await bookingApi.restaurants();
  } catch (error) {
    count.textContent = '';
    showError(document.querySelector('#page-error'), error.message);
    return;
  }

  function update() {
    const { query, cuisine, district, price } = Object.fromEntries(new FormData(form));
    const search = query.trim().toLocaleLowerCase('ru-RU');
    const matches = restaurants.filter(restaurant =>
      restaurant.name.toLocaleLowerCase('ru-RU').includes(search)
      && (!cuisine || restaurant.cuisine === cuisine)
      && (!district || restaurant.district === district)
      && (!price || priceFilters[price](restaurant.price)),
    );

    list.innerHTML = matches.map(restaurant => {
      const photo = restaurant.photos[0];
      return `
        <div class="col-md-6 col-lg-4">
          <article class="card restaurant-card h-100">
            <img class="card-img-top" src="${photoSource(photo.file)}" alt="${escapeHtml(photo.alt)}" width="840" height="560">
            <div class="card-body">
              <div class="card-heading">
                <h3><a class="stretched-link" href="${restaurantLink(restaurant.id)}">${escapeHtml(restaurant.name)}</a></h3>
                <span class="rating"><span class="visually-hidden">Оценка </span><span aria-hidden="true">★</span> ${rating.format(restaurant.rating)}<span class="visually-hidden"> из 5</span></span>
              </div>
              <p class="card-meta">${escapeHtml(restaurant.cuisineName)} · ${escapeHtml(restaurant.districtName)}</p>
              <strong class="price-tag">${money.format(restaurant.price)}</strong>
              <span class="card-meta"> / средний чек</span>
              <span class="card-action" aria-hidden="true">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
              </span>
            </div>
          </article>
        </div>`;
    }).join('');

    count.textContent = `Найдено: ${matches.length}`;
    reset.hidden = !query && !cuisine && !district && !price;
    empty.hidden = matches.length > 0;
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('reset', () => {
    // Собственный элемент управления сбросом скрывается при пустых фильтрах.
    form.elements.query.focus();
    requestAnimationFrame(update);
  });
  update();
}

async function renderRestaurant(session) {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (!id || !/^[a-z0-9-]+$/.test(id)) {
    document.querySelector('#detail-empty').hidden = false;
    return;
  }

  const status = document.querySelector('#detail-status');
  status.textContent = 'Загружаем ресторан…';
  let restaurant;
  try {
    restaurant = await bookingApi.restaurant(id);
  } catch (error) {
    if (error.status === 404) {
      document.querySelector('#detail-empty').hidden = false;
    } else {
      showError(document.querySelector('#page-error'), error.message);
    }
    return;
  } finally {
    status.textContent = '';
  }

  document.title = restaurant.name + ' · За столом';
  document.querySelector('#detail-name').textContent = restaurant.name;
  document.querySelector('#detail-cuisine').textContent = restaurant.cuisineName;
  document.querySelector('#detail-address').textContent = restaurant.address;
  document.querySelector('#venue-address').textContent = restaurant.address;
  document.querySelector('#detail-description').textContent = restaurant.description;
  document.querySelector('#venue-price').textContent = money.format(restaurant.price);
  document.querySelector('#venue-hours').textContent =
    `Ежедневно, ${formatTime(restaurant.opens)}–${formatTime(restaurant.closes)}`;

  document.querySelector('#detail-photos').innerHTML = restaurant.photos.map(photo =>
    `<img src="${photoSource(photo.file)}" alt="${escapeHtml(photo.alt)}">`,
  ).join('');
  document.querySelector('#detail-menu').innerHTML = restaurant.menu.map(dish =>
    `<li><span>${escapeHtml(dish.name)}</span><strong class="price-tag">${money.format(dish.price)}</strong></li>`,
  ).join('');
  document.querySelector('#detail-reviews').innerHTML = restaurant.reviews.map(review => `
    <figure>
      <blockquote class="blockquote"><p>${escapeHtml(review.text)}</p></blockquote>
      <figcaption>${escapeHtml(review.name)}</figcaption>
    </figure>`,
  ).join('');

  const user = await session;
  initBooking(restaurant, user);
  document.querySelector('#restaurant-detail').hidden = false;
  if (params.get('book') === '1' && user) {
    bootstrap.Modal.getOrCreateInstance('#booking-modal').show();
  }
}

function initBooking(restaurant, user) {
  const modal = document.querySelector('#booking-modal');
  const form = document.querySelector('#booking-form');
  const date = document.querySelector('#booking-date');
  const time = document.querySelector('#booking-time');
  const error = document.querySelector('#booking-error');
  const guestPanel = document.querySelector('#booking-guest');
  const login = document.querySelector('#booking-login');
  const submit = form.querySelector('button[type="submit"]');
  const trigger = document.querySelector('#book-table');
  const timeHint = document.querySelector('#booking-time-hint');
  const background = document.querySelectorAll('body > header, body > main, body > footer, body > .skip-link');
  const slots = [];
  let submitting = false;

  for (let hour = restaurant.opens; hour < restaurant.closes; hour += 1) {
    slots.push(formatTime(hour), formatTime(hour, 30));
  }

  function updateSlots() {
    const selected = time.value;
    const now = new Date();
    const available = date.value
      ? slots.filter(slot => visitDate(date.value, slot) > now)
      : [];

    time.replaceChildren(...available.map(slot => new Option(slot, slot)));
    if (available.includes(selected)) time.value = selected;
    if (!available.length) time.add(new Option('Нет доступного времени', ''));
    time.disabled = !available.length;
    timeHint.textContent = available.length ? '' : 'На эту дату нет свободного времени. Выберите другую дату.';
    submit.disabled = submitting || !available.length;
  }

  document.querySelector('#booking-restaurant').textContent = restaurant.name;
  login.href = 'login.html?' + new URLSearchParams({ restaurant: restaurant.id });

  modal.addEventListener('show.bs.modal', () => {
    guestPanel.hidden = Boolean(user);
    form.hidden = !user;
    error.textContent = '';
    date.min = localDateFormat.format(new Date());
    if (!date.value || date.value < date.min) date.value = date.min;
    updateSlots();
  });
  modal.addEventListener('shown.bs.modal', () => {
    background.forEach(element => { element.inert = true; });
    (form.hidden ? login : date).focus();
  });
  modal.addEventListener('hide.bs.modal', () => {
    background.forEach(element => { element.inert = false; });
    if (modal.contains(document.activeElement)) document.activeElement.blur();
  });
  modal.addEventListener('hidden.bs.modal', () => trigger.focus());
  date.addEventListener('input', () => {
    error.textContent = '';
    updateSlots();
  });
  time.addEventListener('input', () => { error.textContent = ''; });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    error.textContent = '';
    if (!user) {
      location.assign(login.href);
      return;
    }

    const booking = {
      restaurantId: restaurant.id,
      date: date.value,
      time: time.value,
      guests: Number(form.elements.guests.value),
    };
    if (!slots.includes(booking.time) || !(visitDate(booking.date, booking.time) > new Date())) {
      showError(error, 'Выберите дату и время предстоящего визита.');
      updateSlots();
      return;
    }

    submitting = true;
    submit.disabled = true;
    try {
      await bookingApi.book(booking);
      location.assign('account.html?booked=1');
    } catch (failure) {
      if (failure.status === 401) {
        location.assign(login.href);
      } else {
        showError(error, failure.message);
        submitting = false;
        updateSlots();
      }
    }
  });
}

async function initAuth(register, session) {
  const form = document.querySelector('#auth-form');
  const error = document.querySelector('#auth-error');
  const submit = form.querySelector('button[type="submit"]');
  const id = new URLSearchParams(location.search).get('restaurant');
  const restaurant = id && /^[a-z0-9-]+$/.test(id) ? id : null;
  const next = restaurant ? restaurantLink(restaurant) + '&book=1' : 'account.html';
  const switchLink = document.querySelector('[data-auth-switch]');

  if (restaurant) switchLink.search = new URLSearchParams({ restaurant });

  form.addEventListener('input', () => { error.textContent = ''; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    error.textContent = '';
    const { name, email, password } = Object.fromEntries(new FormData(form));

    try {
      if (register && name.trim().length < 2) {
        showError(error, 'Введите имя из двух или более символов.');
        form.elements.name.focus();
        return;
      }

      const details = { name: name?.trim(), email, password };
      if (register) await bookingApi.register(details);
      else await bookingApi.login(details);
      location.assign(next);
    } catch (failure) {
      showError(error, failure.message);
    } finally {
      submit.disabled = false;
    }
  });

  if (await session) location.replace(next);
}

async function renderAccount(session) {
  const error = document.querySelector('#page-error');
  let user;
  try {
    user = await session;
  } catch (failure) {
    showError(error, failure.message);
    return;
  }
  if (!user) {
    location.replace('login.html');
    return;
  }

  const logout = document.querySelector('#logout');
  logout.addEventListener('click', async () => {
    logout.disabled = true;
    error.textContent = '';
    try {
      await bookingApi.logout();
      location.assign('index.html');
    } catch (failure) {
      showError(error, failure.message);
      logout.disabled = false;
    }
  });
  logout.hidden = false;
  document.querySelector('#profile-name').textContent = user.name;
  document.querySelector('#profile-email').textContent = user.email;
  document.querySelector('#account-greeting').textContent = 'Здравствуйте, ' + user.name + '!';
  document.querySelector('#account-content').hidden = false;

  if (new URLSearchParams(location.search).get('booked') === '1') {
    document.querySelector('#booking-notice').hidden = false;
    history.replaceState(null, '', 'account.html');
  }

  const list = document.querySelector('#booking-list');
  const empty = document.querySelector('#booking-empty');
  const status = document.querySelector('#booking-status');
  let bookings;
  try {
    bookings = await bookingApi.bookings();
  } catch (failure) {
    if (failure.status === 401) location.replace('login.html');
    else showError(error, failure.message);
    return;
  } finally {
    status.hidden = true;
  }

  for (const booking of bookings) {
    const visit = visitDate(booking.date, booking.time);
    const item = document.createElement('li');
    item.className = 'booking-row';
    const details = document.createElement('div');
    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.href = restaurantLink(booking.restaurantId);
    link.textContent = booking.restaurantName;
    title.append(link);
    const dateLine = document.createElement('p');
    dateLine.textContent = `${dateFormat.format(visit)}, ${booking.time} · Гостей: ${booking.guests}`;
    details.append(title, dateLine);
    const status = document.createElement('span');
    status.className = 'booking-badge';
    status.textContent = visit >= new Date() ? 'Предстоящее' : 'Прошедшее';
    item.append(details, status);
    list.append(item);
  }

  empty.hidden = list.childElementCount > 0;
}

const session = bookingApi.currentUser().then(user => {
  document.querySelector('[data-nav-guest]').hidden = Boolean(user);
  document.querySelector('[data-nav-account]').hidden = !user;
  return user;
});

const page = document.body.dataset.page;
if (page === 'account') {
  renderAccount(session);
} else {
  const guestSession = session.catch(() => null);
  if (page === 'catalog') renderCatalog();
  if (page === 'detail') renderRestaurant(guestSession);
  if (page === 'login' || page === 'register') initAuth(page === 'register', guestSession);
}
