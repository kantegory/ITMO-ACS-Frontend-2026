const page = document.body.dataset.page;
const byId = id => document.getElementById(id);
const sessionKey = 'stolik_session';

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey));
    if (!session?.accessToken || !session?.userId) return null;
    const payload = JSON.parse(atob(session.accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp * 1000 <= Date.now() || String(payload.sub) !== String(session.userId)) {
      localStorage.removeItem(sessionKey);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(sessionKey);
    return null;
  }
}

function saveSession(accessToken) {
  const payload = JSON.parse(atob(accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  localStorage.setItem(sessionKey, JSON.stringify({ accessToken, userId: payload.sub }));
}

async function api(path, options = {}) {
  const session = readSession();
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (session) headers.Authorization = `Bearer ${session.accessToken}`;
  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('Не удалось подключиться к серверу. Проверьте, что запущен npm start.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && !['/login', '/register'].includes(path)) {
      localStorage.removeItem(sessionKey);
      throw new Error('Сессия истекла. Войдите снова.');
    }
    if ((response.status === 400 || response.status === 401) && path === '/login') throw new Error('Неверная почта или пароль.');
    if (response.status === 400 && path === '/register') throw new Error('Этот адрес уже зарегистрирован или данные введены неверно.');
    if (response.status === 403) throw new Error('Нет доступа к этой записи.');
    if (response.status === 404) throw new Error('Запись не найдена.');
    throw new Error(data?.message || `Ошибка сервера (${response.status}).`);
  }
  return data;
}

function showError(id, message) {
  const element = byId(id);
  element.textContent = message;
  element.classList.remove('d-none');
}

function addText(parent, tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function prettyDate(date) { return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU'); }
function localToday() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function initSearch() {
  const list = byId('restaurantList');
  const form = byId('filters');
  let requestNumber = 0;
  async function render() {
    const currentRequest = ++requestNumber;
    const params = new URLSearchParams();
    const name = byId('searchName').value.trim();
    if (name) params.set('name_like', name);
    if (byId('cuisine').value) params.set('cuisine', byId('cuisine').value);
    if (byId('location').value) params.set('location', byId('location').value);
    if (byId('price').value) params.set('price_lte', byId('price').value);
    byId('searchError').classList.add('d-none');
    try {
      const restaurants = await api(`/restaurants?${params}`);
      if (currentRequest !== requestNumber) return;
      list.replaceChildren();
      byId('resultCount').textContent = `Найдено ресторанов: ${restaurants.length}`;
      byId('emptyResults').classList.toggle('d-none', restaurants.length > 0);
      for (const item of restaurants) {
        const col = addText(list, 'div', 'col-12 col-md-6 col-lg-4', '');
        const card = addText(col, 'article', 'card simple-card restaurant-card', '');
        const img = document.createElement('img');
        img.src = item.photos[0]; img.alt = `Интерьер ресторана «${item.name}»`; img.loading = 'lazy'; img.className = 'card-img-top';
        card.append(img);
        const body = addText(card, 'div', 'card-body', '');
        addText(body, 'h2', 'h5 card-title', item.name);
        addText(body, 'p', 'card-text text-secondary small', `${item.cuisine} кухня · ${item.location}`);
        addText(body, 'p', 'card-text', `Средний чек: ${item.price} ₽`);
        const link = addText(body, 'a', 'btn btn-outline-primary', 'Подробнее');
        link.href = `restaurant.html?id=${encodeURIComponent(item.id)}`;
      }
    } catch (error) {
      if (currentRequest === requestNumber) {
        list.replaceChildren();
        byId('resultCount').textContent = '';
        byId('emptyResults').classList.add('d-none');
        showError('searchError', error.message);
      }
    }
  }
  form.addEventListener('change', render);
  byId('searchName').addEventListener('input', render);
  form.addEventListener('reset', () => setTimeout(render, 0));
  render();
}

async function initRestaurant() {
  const id = new URLSearchParams(location.search).get('id');
  if (!id) { byId('restaurantNotFound').classList.remove('d-none'); return; }
  let item;
  try { item = await api(`/restaurants/${encodeURIComponent(id)}`); }
  catch (error) {
    if (error.message === 'Запись не найдена.') byId('restaurantNotFound').classList.remove('d-none');
    else showError('restaurantError', error.message);
    return;
  }
  byId('restaurantContent').classList.remove('d-none');
  document.title = `${item.name} — Столик`;
  byId('restaurantName').textContent = item.name;
  byId('restaurantMeta').textContent = `${item.cuisine} кухня · ${item.location} · ${item.address} · средний чек ${item.price} ₽`;
  byId('restaurantDescription').textContent = item.description;
  byId('bookingRestaurantName').textContent = item.name;
  for (const [index, url] of item.photos.entries()) {
    const col = addText(byId('restaurantPhotos'), 'div', 'col-12 col-md-6', '');
    const img = document.createElement('img');
    img.src = url; img.alt = `Фото ${index + 1} ресторана «${item.name}»`; img.className = 'detail-photo'; img.loading = 'lazy';
    col.append(img);
  }
  for (const [dish, price] of item.menu) {
    const row = addText(byId('restaurantMenu'), 'div', 'list-group-item d-flex justify-content-between gap-3', '');
    addText(row, 'span', '', dish); addText(row, 'span', 'text-nowrap', price);
  }
  for (const [author, comment] of item.reviews) {
    const review = addText(byId('restaurantReviews'), 'div', 'review', '');
    addText(review, 'strong', '', author); addText(review, 'p', 'mb-0 mt-1', comment);
  }
  const dateInput = byId('bookingDate');
  dateInput.min = localToday(); dateInput.value = localToday();
  byId('bookingForm').addEventListener('submit', async event => {
    event.preventDefault();
    byId('bookingError').classList.add('d-none');
    const session = readSession();
    if (!session) { showError('bookingError', 'Сначала войдите в аккаунт, чтобы забронировать столик.'); return; }
    const date = dateInput.value;
    const time = byId('bookingTime').value;
    const guests = Number(byId('bookingGuests').value);
    if (!date || date < localToday() || !time || new Date(`${date}T${time}:00`) <= new Date() || !Number.isInteger(guests) || guests < 1 || guests > 6) {
      showError('bookingError', 'Выберите будущую дату, время и количество гостей.'); return;
    }
    const button = byId('bookingForm').querySelector('[type="submit"]');
    button.disabled = true;
    try {
      await api('/bookings', { method: 'POST', body: JSON.stringify({ userId: session.userId, restaurantId: item.id, date, time, guests }) });
      location.href = 'history.html';
    } catch (error) { showError('bookingError', error.message); button.disabled = false; }
  });
}

function initLogin() {
  byId('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    byId('loginError').classList.add('d-none');
    const button = byId('loginForm').querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const result = await api('/login', { method: 'POST', body: JSON.stringify({ email: byId('loginEmail').value.trim().toLowerCase(), password: byId('loginPassword').value }) });
      saveSession(result.accessToken);
      location.href = 'account.html';
    } catch (error) { showError('loginError', error.message); button.disabled = false; }
  });
}

function initRegister() {
  byId('registerForm').addEventListener('submit', async event => {
    event.preventDefault();
    byId('registerError').classList.add('d-none');
    const password = byId('registerPassword').value;
    const repeat = byId('registerPasswordRepeat');
    if (password !== repeat.value) { repeat.classList.add('is-invalid'); return; }
    repeat.classList.remove('is-invalid');
    const button = byId('registerForm').querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const result = await api('/register', { method: 'POST', body: JSON.stringify({ name: byId('registerName').value.trim(), email: byId('registerEmail').value.trim().toLowerCase(), password }) });
      saveSession(result.accessToken);
      location.href = 'account.html';
    } catch (error) { showError('registerError', error.message); button.disabled = false; }
  });
  byId('registerPasswordRepeat').addEventListener('input', () => byId('registerPasswordRepeat').classList.remove('is-invalid'));
}

async function initAccount() {
  const session = readSession();
  if (!session) { byId('accountGuest').classList.remove('d-none'); return; }
  try {
    const user = await api(`/users/${session.userId}`);
    byId('accountName').textContent = user.name;
    byId('accountEmail').textContent = user.email;
    byId('accountInfo').classList.remove('d-none');
    byId('logoutButton').addEventListener('click', () => { localStorage.removeItem(sessionKey); location.reload(); });
  } catch (error) { showError('accountError', error.message); }
}

async function initHistory() {
  const session = readSession();
  if (!session) { byId('historyGuest').classList.remove('d-none'); return; }
  try {
    const [bookings, restaurants] = await Promise.all([
      api(`/bookings?userId=${encodeURIComponent(session.userId)}&_sort=date,time&_order=desc,desc`),
      api('/restaurants')
    ]);
    if (bookings.length === 0) { byId('historyEmpty').classList.remove('d-none'); return; }
    for (const booking of bookings) {
      const restaurant = restaurants.find(item => item.id === booking.restaurantId);
      const col = addText(byId('historyList'), 'div', 'col-12 col-md-6', '');
      const card = addText(col, 'article', 'card simple-card h-100', '');
      const body = addText(card, 'div', 'card-body', '');
      const title = addText(body, 'h2', 'h5', '');
      if (restaurant) {
        const link = addText(title, 'a', '', restaurant.name);
        link.href = `restaurant.html?id=${encodeURIComponent(restaurant.id)}`;
      } else title.textContent = 'Ресторан больше не доступен';
      addText(body, 'p', 'mb-1', `${prettyDate(booking.date)} в ${booking.time}`);
      addText(body, 'p', 'mb-1', `Гостей: ${booking.guests}`);
    }
  } catch (error) { showError('historyError', error.message); }
}

if (page === 'search') initSearch();
if (page === 'restaurant') initRestaurant();
if (page === 'login') initLogin();
if (page === 'register') initRegister();
if (page === 'account') initAccount();
if (page === 'history') initHistory();
