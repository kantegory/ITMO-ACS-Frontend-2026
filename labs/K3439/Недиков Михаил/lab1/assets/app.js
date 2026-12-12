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

function visitDate(date, time) {
  return new Date(`${date}T${time}:00+03:00`);
}

function formatTime(hour, minute = 0) {
  return [hour, minute].map(value => String(value).padStart(2, '0')).join(':');
}

function currentUser() {
  try {
    return bookingStorage.currentUser();
  } catch {
    return null;
  }
}

function showError(element, message) {
  element.textContent = message;
  element.hidden = false;
}

function renderCatalog() {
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

  function update() {
    const { query, cuisine, district, price } = Object.fromEntries(new FormData(form));
    const search = query.trim().toLocaleLowerCase('ru-RU');
    const matches = restaurants.filter(restaurant =>
      restaurant.name.toLocaleLowerCase('ru-RU').includes(search)
      && (!cuisine || restaurant.cuisine === cuisine)
      && (!district || restaurant.district === district)
      && (!price || priceFilters[price](restaurant.price)),
    );

    // В шаблон попадают только данные встроенного каталога.
    list.innerHTML = matches.map(restaurant => {
      const photo = restaurant.photos[0];
      return `
        <div class="col-md-6 col-lg-4">
          <article class="card restaurant-card h-100">
            <img class="card-img-top" src="assets/images/${photo.file}" alt="${photo.alt}" width="840" height="560">
            <div class="card-body">
              <div class="card-heading">
                <h3><a class="stretched-link" href="${restaurantLink(restaurant.id)}">${restaurant.name}</a></h3>
                <span class="rating" aria-label="Оценка ${rating.format(restaurant.rating)} из 5"><span aria-hidden="true">★</span> ${rating.format(restaurant.rating)}</span>
              </div>
              <p class="card-meta">${restaurant.cuisineName} · ${restaurant.districtName}</p>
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

  form.addEventListener('input', update);
  form.addEventListener('reset', () => {
    // Собственный элемент управления сбросом скрывается при пустых фильтрах.
    form.elements.query.focus();
    requestAnimationFrame(update);
  });
  update();
}

function renderRestaurant() {
  const params = new URLSearchParams(location.search);
  const restaurant = restaurantById.get(params.get('id'));
  if (!restaurant) {
    document.querySelector('#detail-empty').hidden = false;
    return;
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
    `<img src="assets/images/${photo.file}" alt="${photo.alt}">`,
  ).join('');
  document.querySelector('#detail-menu').innerHTML = restaurant.menu.map(dish =>
    `<li><span>${dish.name}</span><strong class="price-tag">${money.format(dish.price)}</strong></li>`,
  ).join('');
  document.querySelector('#detail-reviews').innerHTML = restaurant.reviews.map(review => `
    <figure>
      <blockquote class="blockquote"><p>${review.text}</p></blockquote>
      <figcaption>${review.name}</figcaption>
    </figure>`,
  ).join('');

  initBooking(restaurant);
  document.querySelector('#restaurant-detail').hidden = false;
  if (params.get('book') === '1' && currentUser()) {
    bootstrap.Modal.getOrCreateInstance('#booking-modal').show();
  }
}

function initBooking(restaurant) {
  const modal = document.querySelector('#booking-modal');
  const form = document.querySelector('#booking-form');
  const date = document.querySelector('#booking-date');
  const time = document.querySelector('#booking-time');
  const error = document.querySelector('#booking-error');
  const guestPanel = document.querySelector('#booking-guest');
  const login = document.querySelector('#booking-login');
  const submit = form.querySelector('button[type="submit"]');
  const trigger = document.querySelector('#book-table');
  const slots = [];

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
    submit.disabled = !available.length;
  }

  document.querySelector('#booking-restaurant').textContent = restaurant.name;
  login.href = 'login.html?' + new URLSearchParams({ restaurant: restaurant.id });

  modal.addEventListener('show.bs.modal', () => {
    const user = currentUser();
    guestPanel.hidden = Boolean(user);
    form.hidden = !user;
    error.hidden = true;
    date.min = localDateFormat.format(new Date());
    if (!date.value || date.value < date.min) date.value = date.min;
    updateSlots();
  });
  modal.addEventListener('shown.bs.modal', () => (form.hidden ? login : date).focus());
  modal.addEventListener('hidden.bs.modal', () => trigger.focus());
  date.addEventListener('input', () => {
    error.hidden = true;
    updateSlots();
  });
  time.addEventListener('input', () => { error.hidden = true; });

  form.addEventListener('submit', event => {
    event.preventDefault();
    error.hidden = true;
    const user = currentUser();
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

    try {
      if (!bookingStorage.addBooking(user.email, booking)) {
        showError(error, 'У вас уже есть бронирование на это время в этом ресторане.');
        return;
      }
    } catch {
      showError(error, 'Не удалось сохранить бронирование. Проверьте настройки хранилища браузера.');
      return;
    }

    location.assign('account.html?booked=1');
  });
}

function initAuth(register) {
  const form = document.querySelector('#auth-form');
  const error = document.querySelector('#auth-error');
  const submit = form.querySelector('button[type="submit"]');
  const restaurant = restaurantById.get(new URLSearchParams(location.search).get('restaurant'));
  const next = restaurant ? restaurantLink(restaurant.id) + '&book=1' : 'account.html';
  const switchLink = document.querySelector('[data-auth-switch]');

  if (restaurant) switchLink.search = new URLSearchParams({ restaurant: restaurant.id });
  if (currentUser()) {
    location.replace(next);
    return;
  }

  form.addEventListener('input', () => { error.hidden = true; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    error.hidden = true;
    const { name, email, password } = Object.fromEntries(new FormData(form));

    try {
      if (register && name.trim().length < 2) {
        showError(error, 'Введите имя из двух или более символов.');
        form.elements.name.focus();
        return;
      }

      const details = { name: name?.trim(), email: email.trim().toLowerCase(), password };
      const success = register
        ? await bookingStorage.register(details)
        : await bookingStorage.login(details);

      if (success) {
        location.assign(next);
        return;
      }

      showError(error, register ? 'Аккаунт с этой почтой уже существует.' : 'Неверная почта или пароль.');
    } catch {
      showError(error, 'Не удалось открыть хранилище аккаунтов. Проверьте настройки браузера и адрес сайта.');
    } finally {
      submit.disabled = false;
    }
  });
}

function renderAccount() {
  const user = currentUser();
  if (!user) {
    location.replace('login.html');
    return;
  }

  const logout = document.querySelector('#logout');
  logout.addEventListener('click', () => {
    bookingStorage.logout();
    location.assign('index.html');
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
  const bookings = bookingStorage.listBookings(user.email)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  for (const booking of bookings) {
    const venue = restaurantById.get(booking.restaurantId);
    if (!venue) continue;

    const visit = visitDate(booking.date, booking.time);
    const item = document.createElement('li');
    item.className = 'booking-row';
    const details = document.createElement('div');
    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.href = restaurantLink(venue.id);
    link.textContent = venue.name;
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

const user = currentUser();
document.querySelector('[data-nav-guest]').hidden = Boolean(user);
document.querySelector('[data-nav-account]').hidden = !user;

const pages = {
  catalog: renderCatalog,
  detail: renderRestaurant,
  login: () => initAuth(false),
  register: () => initAuth(true),
  account: renderAccount,
};
pages[document.body.dataset.page]();
