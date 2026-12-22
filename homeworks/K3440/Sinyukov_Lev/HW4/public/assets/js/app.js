const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const API = '/api';
const tokenKey = 'reserva.hw4.token';
let restaurants = [];
let currentUser = null;

async function request(path, options = {}) {
  const token = localStorage.getItem(tokenKey);
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Нет связи с API. Проверьте, что запущен npm start.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !path.includes('/auth/login')) localStorage.removeItem(tokenKey);
    throw new Error(data.error || `Ошибка API: ${response.status}`);
  }
  return data;
}

const send = (path, method, data) => request(path, { method, body: JSON.stringify(data) });
const money = value => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
const imagePath = place => `assets/images/${place.image}`;

function showToast(message) {
  const toast = $('#toast-message');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 4500);
}

function setText(selector, value) { const element = $(selector); if (element) element.textContent = value; }
function localToday() {
  const date = new Date();
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function loginUrl() {
  const next = `${location.pathname.split('/').pop()}${location.search}`;
  return `login.html?next=${encodeURIComponent(next)}`;
}
function safeNext() {
  const next = new URLSearchParams(location.search).get('next');
  return next && /^(?:index|restaurant|bookings|profile)\.html(?:[?#][^:]*)?$/.test(next) ? next : 'profile.html';
}

function initNavigation() {
  const button = $('.mobile-menu');
  const nav = $('#site-navigation');
  button?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Открыть меню');
      button.focus();
    }
  });
  if (localStorage.getItem(tokenKey)) {
    const actions = $('.header-actions');
    if (actions) {
      actions.replaceChildren();
      const profile = document.createElement('a');
      profile.className = 'button button-outline button-sm';
      profile.href = 'profile.html';
      profile.textContent = 'Кабинет';
      const logout = document.createElement('button');
      logout.className = 'button button-primary button-sm';
      logout.type = 'button';
      logout.textContent = 'Выйти';
      logout.addEventListener('click', async () => {
        try { await request('/auth/logout', { method: 'POST' }); } catch { /* local sign-out still works */ }
        localStorage.removeItem(tokenKey);
        location.href = 'index.html';
      });
      actions.append(profile, logout);
    }
  }
}

function makeCard(place) {
  const article = document.createElement('article');
  article.className = 'restaurant-card';
  article.dataset.cuisine = place.cuisine;
  article.dataset.location = place.location;
  article.dataset.name = place.name;
  article.dataset.price = place.price;
  const art = document.createElement('div'); art.className = 'card-art';
  const image = document.createElement('img'); image.src = imagePath(place); image.alt = `Интерьер ресторана ${place.name}`;
  art.append(image);
  const body = document.createElement('div'); body.className = 'card-body';
  const row = document.createElement('div'); row.className = 'card-title-row';
  const title = document.createElement('h4');
  const link = document.createElement('a'); link.href = `restaurant.html?place=${encodeURIComponent(place.id)}`; link.textContent = place.name;
  title.append(link);
  const rating = document.createElement('span'); rating.className = 'rating'; rating.setAttribute('role', 'img'); rating.setAttribute('aria-label', `Рейтинг: ${place.rating} из 5`); rating.textContent = `★ ${place.rating}`;
  row.append(title, rating);
  const meta = document.createElement('p'); meta.className = 'card-meta'; meta.textContent = `${place.cuisine} кухня · ${place.location} · ${money(place.price)}`;
  const footer = document.createElement('div'); footer.className = 'card-footer';
  const details = document.createElement('a'); details.href = link.href; details.textContent = 'Подробнее'; details.setAttribute('aria-label', `Подробнее о ресторане ${place.name}`);
  footer.append(details); body.append(row, meta, footer); article.append(art, body);
  return article;
}

async function initSearch() {
  const filters = $('#filters-form');
  const list = $('#restaurant-list');
  const count = $('#result-count');
  const empty = $('#empty-state');
  const query = $('#search-query');
  const heroLocation = $('#hero-location');
  const heroCuisine = $('#hero-cuisine');
  count.textContent = 'Загрузка…';
  try {
    restaurants = await request('/restaurants');
    list.replaceChildren(...restaurants.map(makeCard));
    list.setAttribute('aria-busy', 'false');
  } catch (error) {
    count.textContent = 'Ошибка загрузки';
    list.textContent = error.message;
    list.setAttribute('aria-busy', 'false');
    showToast(error.message);
    return;
  }
  const render = () => {
    const cuisines = $$('input[name="cuisine"]:checked', filters).map(input => input.value);
    const prices = $$('input[name="price"]:checked', filters).map(input => Number(input.value));
    const maxPrice = prices.length ? Math.max(...prices) : Infinity;
    const location = $('select[name="location"]', filters).value;
    const words = query.value.trim().toLocaleLowerCase('ru');
    let visible = 0;
    $$('.restaurant-card', list).forEach(card => {
      const matches = (!cuisines.length || cuisines.includes(card.dataset.cuisine)) &&
        (!location || location === card.dataset.location) && Number(card.dataset.price) <= maxPrice &&
        (!words || `${card.dataset.name} ${card.dataset.cuisine}`.toLocaleLowerCase('ru').includes(words));
      card.hidden = !matches;
      if (matches) visible++;
    });
    count.textContent = `${visible} ${visible === 1 ? 'ресторан' : visible < 5 && visible > 1 ? 'ресторана' : 'ресторанов'}`;
    empty.classList.toggle('is-visible', visible === 0);
  };
  filters.addEventListener('input', render);
  filters.addEventListener('change', render);
  filters.addEventListener('reset', () => { query.value = ''; heroLocation.value = ''; heroCuisine.value = ''; setTimeout(render, 0); });
  query.addEventListener('input', render);
  $('#hero-search').addEventListener('submit', event => {
    event.preventDefault();
    $('select[name="location"]', filters).value = heroLocation.value;
    $$('input[name="cuisine"]', filters).forEach(input => { input.checked = input.value === heroCuisine.value; });
    render();
    $('#restaurants').scrollIntoView({ behavior: 'smooth' });
  });
  $('#empty-reset').addEventListener('click', () => filters.reset());
  render();
}

async function initRestaurant() {
  const key = new URLSearchParams(location.search).get('place') || 'leaves';
  let place;
  try { place = await request(`/restaurants/${encodeURIComponent(key)}`); }
  catch (error) {
    setText('#detail-name', 'Ресторан не найден');
    showToast(error.message);
    $('#booking-preview').hidden = true;
    return;
  }
  setText('#crumb-name', place.name);
  setText('#detail-cuisine', `${place.cuisine} кухня · ${place.location}`);
  setText('#detail-name', place.name);
  setText('#detail-lead', place.lead);
  setText('#detail-description', place.description);
  setText('#detail-rating', place.rating);
  setText('#detail-location', place.location);
  setText('#detail-price', `Средний чек ${money(place.price)}`);
  document.title = `${place.name} — RESERVA`;
  ['#detail-image', '#detail-image-2', '#detail-image-3'].forEach(selector => {
    const image = $(selector); image.src = imagePath(place); image.alt = selector === '#detail-image' ? `Интерьер ресторана ${place.name}` : '';
  });
  $('#detail-menu').replaceChildren(...place.menu.map(([name, description, price]) => {
    const item = document.createElement('div'); item.className = 'menu-item'; item.setAttribute('role', 'listitem');
    const copy = document.createElement('div');
    const title = document.createElement('strong'); title.textContent = name;
    const desc = document.createElement('span'); desc.textContent = description;
    const cost = document.createElement('b'); cost.textContent = price;
    copy.append(title, desc); item.append(copy, cost); return item;
  }));
  const date = $('#booking-date');
  date.min = localToday(); date.value = localToday();
  const dialog = $('#booking-dialog');
  $('#booking-preview').addEventListener('submit', async event => {
    event.preventDefault();
    const time = $('#booking-time').value;
    const guests = $('#booking-guests').value;
    if (new Date(`${date.value}T${time}:00`) <= new Date()) { showToast('Выберите будущую дату и время.'); return; }
    if (!localStorage.getItem(tokenKey)) { location.href = loginUrl(); return; }
    try { currentUser = await request('/auth/me'); }
    catch { location.href = loginUrl(); return; }
    setText('#booking-summary', `${place.name} · ${new Date(`${date.value}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} · ${time} · ${guests} гостей`);
    $('#guest-name').value = currentUser.name;
    $('#guest-phone').value = currentUser.phone;
    setText('#booking-error', '');
    dialog.showModal();
  });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  $('#cancel-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  $('#booking-confirm').addEventListener('submit', async event => {
    event.preventDefault();
    const name = $('#guest-name').value.trim();
    const phone = $('#guest-phone').value.trim();
    const error = $('#booking-error');
    if (name.length < 2 || !/^[+0-9()\-\s]{10,20}$/.test(phone)) { error.textContent = 'Проверьте имя и номер телефона.'; return; }
    const button = $('#booking-confirm button[type="submit"]'); button.disabled = true;
    try {
      await send('/bookings', 'POST', { place: place.id, date: date.value, time: $('#booking-time').value, guests: Number($('#booking-guests').value), name, phone });
      location.href = 'bookings.html?created=1';
    } catch (cause) { error.textContent = cause.message; button.disabled = false; }
  });
}

function initAuth() {
  const register = $('#register-form');
  register?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('button[type="submit"]', register); button.disabled = true;
    try {
      const data = await send('/auth/register', 'POST', { name: $('#register-name').value.trim(), email: $('#register-email').value.trim(), password: $('#register-password').value });
      localStorage.setItem(tokenKey, data.token);
      location.href = safeNext();
    } catch (error) { showToast(error.message); button.disabled = false; }
  });
  const login = $('#login-form');
  login?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('button[type="submit"]', login); button.disabled = true;
    try {
      const data = await send('/auth/login', 'POST', { email: $('#login-email').value.trim(), password: $('#login-password').value });
      localStorage.setItem(tokenKey, data.token);
      location.href = safeNext();
    } catch (error) { showToast(error.message); button.disabled = false; }
  });
}

function bookingIsUpcoming(booking) {
  return booking.status !== 'cancelled' && new Date(`${booking.date}T${booking.time}:00`) >= new Date();
}
function createBookingItem(booking, allowCancel = false) {
  const place = restaurants.find(item => item.id === booking.place);
  const article = document.createElement('article'); article.className = 'booking-item';
  const image = document.createElement('img'); image.src = place ? imagePath(place) : 'assets/images/terrace.png'; image.alt = '';
  const copy = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = place?.name || 'Ресторан';
  const details = document.createElement('p');
  const date = new Date(`${booking.date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  details.textContent = `${date} · ${booking.time} · ${booking.guests} гостей`;
  copy.append(title, details);
  const statusWrap = document.createElement('div'); statusWrap.className = 'booking-status';
  const status = document.createElement('span');
  const upcoming = bookingIsUpcoming(booking);
  status.className = `status${booking.status === 'cancelled' ? ' cancelled' : upcoming ? '' : ' past'}`;
  status.textContent = booking.status === 'cancelled' ? 'Отменено' : upcoming ? 'Подтверждено в демо API' : 'Завершено';
  statusWrap.append(status);
  if (allowCancel && upcoming) {
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Отменить'; cancel.setAttribute('aria-label', `Отменить бронирование в ${place?.name || 'ресторане'} на ${date}, ${booking.time}`); cancel.dataset.cancelBooking = booking.id;
    statusWrap.append(document.createElement('br'), cancel);
  }
  article.append(image, copy, statusWrap);
  return article;
}

async function initAccount() {
  if (!localStorage.getItem(tokenKey)) { location.href = loginUrl(); return; }
  let bookings;
  try {
    [currentUser, bookings, restaurants] = await Promise.all([request('/auth/me'), request('/bookings'), request('/restaurants')]);
  } catch (error) {
    if (!localStorage.getItem(tokenKey)) { location.href = loginUrl(); return; }
    showToast(error.message);
    return;
  }
  const upcoming = bookings.filter(bookingIsUpcoming);
  if (document.body.dataset.page === 'profile') {
    setText('#welcome-title', `Здравствуйте, ${currentUser.name}!`);
    setText('#stat-upcoming', String(upcoming.length));
    setText('#stat-total', String(bookings.length));
    setText('#stat-restaurants', String(restaurants.length));
    if (upcoming.length) $('#profile-bookings').replaceChildren(...upcoming.slice(0, 3).map(booking => createBookingItem(booking)));
    $('#profile-name').value = currentUser.name;
    $('#profile-email').value = currentUser.email;
    $('#profile-phone').value = currentUser.phone;
    $('#profile-form').addEventListener('submit', async event => {
      event.preventDefault();
      const button = $('#profile-form button[type="submit"]'); button.disabled = true;
      try {
        currentUser = await send('/profile', 'PATCH', { name: $('#profile-name').value.trim(), email: $('#profile-email').value.trim(), phone: $('#profile-phone').value.trim() });
        setText('#welcome-title', `Здравствуйте, ${currentUser.name}!`);
        showToast('Данные сохранены на сервере.');
      } catch (error) { showToast(error.message); }
      finally { button.disabled = false; }
    });
  }
  if (document.body.dataset.page === 'bookings') {
    if (upcoming.length) $('#current-bookings').replaceChildren(...upcoming.map(booking => createBookingItem(booking, true)));
    const previous = bookings.filter(booking => !bookingIsUpcoming(booking));
    if (previous.length) $('#history-bookings').replaceChildren(...previous.map(booking => createBookingItem(booking)));
    $('#current-bookings').addEventListener('click', async event => {
      const button = event.target.closest('[data-cancel-booking]');
      if (!button || !confirm('Отменить бронирование?')) return;
      button.disabled = true;
      try { await send(`/bookings/${encodeURIComponent(button.dataset.cancelBooking)}`, 'PATCH', { status: 'cancelled' }); location.reload(); }
      catch (error) { showToast(error.message); button.disabled = false; }
    });
    if (new URLSearchParams(location.search).has('created')) {
      showToast('Бронирование сохранено в демо API.');
      history.replaceState(null, '', 'bookings.html');
    }
  }
}

initNavigation();
if (document.body.dataset.page === 'search') initSearch();
if (document.body.dataset.page === 'restaurant') initRestaurant();
if (['login', 'register'].includes(document.body.dataset.page)) initAuth();
if (['profile', 'bookings'].includes(document.body.dataset.page)) initAccount();

