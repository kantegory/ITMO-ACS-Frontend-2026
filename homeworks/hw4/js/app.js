const restaurants = [
  {
    id: 'mama-mia', name: 'Мама Мия', cuisine: 'Итальянская', location: 'Центр', price: 1400,
    address: 'Невский проспект, 48', description: 'Небольшое кафе с пиццей, пастой и домашними десертами. Подходит для обеда с друзьями.',
    photos: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80',
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=900&q=80'
    ],
    menu: [['Маргарита', '590 ₽'], ['Паста карбонара', '680 ₽'], ['Тирамису', '390 ₽']],
    reviews: [['Анна', 'Вкусная паста и приятная обстановка.'], ['Михаил', 'Зашли на обед, всё принесли быстро.']]
  },
  {
    id: 'khinkalnaya', name: 'Хинкальная №1', cuisine: 'Грузинская', location: 'Петроградский', price: 1200,
    address: 'Большой проспект П.С., 62', description: 'Хинкали, хачапури и другие грузинские блюда. Есть большие столы для компании.',
    photos: [
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=900&q=80',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=80'
    ],
    menu: [['Хинкали, 4 шт.', '520 ₽'], ['Хачапури по-аджарски', '640 ₽'], ['Лимонад', '250 ₽']],
    reviews: [['Илья', 'Хинкали понравились, порции хорошие.'], ['Мария', 'По вечерам бывает шумно, но еда отличная.']]
  },
  {
    id: 'sakura', name: 'Сакура', cuisine: 'Японская', location: 'Василеостровский', price: 1700,
    address: 'Средний проспект В.О., 30', description: 'Суши, роллы и горячие блюда. Спокойное место для ужина.',
    photos: [
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80'
    ],
    menu: [['Ролл Филадельфия', '720 ₽'], ['Мисо суп', '310 ₽'], ['Том ям', '690 ₽']],
    reviews: [['Даша', 'Уютно, роллы свежие.'], ['Олег', 'Хорошее место рядом с метро.']]
  },
  {
    id: 'domashniy', name: 'Домашний обед', cuisine: 'Русская', location: 'Московский', price: 900,
    address: 'Московский проспект, 172', description: 'Простые знакомые блюда на каждый день. Быстрый обед по доступной цене.',
    photos: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=80',
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=900&q=80'
    ],
    menu: [['Борщ', '350 ₽'], ['Котлета с пюре', '490 ₽'], ['Морс', '150 ₽']],
    reviews: [['Сергей', 'Нормальный обед за свои деньги.'], ['Елена', 'Всё просто и по-домашнему.']]
  }
];

const userKey = 'stolik_user';
const bookingsKey = 'stolik_bookings';
const page = document.body.dataset.page;
const byId = id => document.getElementById(id);

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function currentUser() { return readStorage(userKey, null); }
function getBookings() { return readStorage(bookingsKey, []); }
function saveUser(user) { localStorage.setItem(userKey, JSON.stringify(user)); }
function prettyDate(date) { return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU'); }

function addText(parent, tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function initSearch() {
  const list = byId('restaurantList');
  const form = byId('filters');
  function render() {
    const name = byId('searchName').value.trim().toLocaleLowerCase('ru');
    const cuisine = byId('cuisine').value;
    const location = byId('location').value;
    const price = Number(byId('price').value) || Infinity;
    const found = restaurants.filter(item => item.name.toLocaleLowerCase('ru').includes(name) && (!cuisine || item.cuisine === cuisine) && (!location || item.location === location) && item.price <= price);
    list.replaceChildren();
    byId('resultCount').textContent = `Найдено ресторанов: ${found.length}`;
    byId('emptyResults').classList.toggle('d-none', found.length > 0);
    for (const item of found) {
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
  }
  form.addEventListener('change', render);
  byId('searchName').addEventListener('input', render);
  form.addEventListener('reset', () => setTimeout(render, 0));
  render();
}

function initRestaurant() {
  const id = new URLSearchParams(location.search).get('id');
  const item = restaurants.find(restaurant => restaurant.id === id);
  if (!item) { byId('restaurantNotFound').classList.remove('d-none'); return; }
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
    addText(review, 'strong', '', author);
    addText(review, 'p', 'mb-0 mt-1', comment);
  }
  const dateInput = byId('bookingDate');
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  dateInput.min = localToday;
  dateInput.value = localToday;
  byId('bookingForm').addEventListener('submit', event => {
    event.preventDefault();
    const error = byId('bookingError');
    const user = currentUser();
    if (!user) {
      error.innerHTML = 'Сначала <a href="login.html">войдите</a>, чтобы сохранить бронирование.';
      error.classList.remove('d-none');
      error.focus();
      return;
    }
    const date = dateInput.value;
    const time = byId('bookingTime').value;
    if (!date || date < localToday || !time || new Date(`${date}T${time}:00`) < new Date()) {
      error.textContent = 'Выберите будущую дату и время.';
      error.classList.remove('d-none');
      error.focus();
      return;
    }
    const bookings = getBookings();
    bookings.push({ id: Date.now(), email: user.email, restaurantId: item.id, date, time, guests: Number(byId('bookingGuests').value) });
    localStorage.setItem(bookingsKey, JSON.stringify(bookings));
    location.href = 'history.html';
  });
}

function initLogin() {
  byId('loginForm').addEventListener('submit', event => {
    event.preventDefault();
    const email = byId('loginEmail').value.trim().toLowerCase();
    const existing = currentUser();
    const name = existing?.email === email ? existing.name : email.split('@')[0];
    saveUser({ name, email });
    location.href = 'account.html';
  });
}

function initRegister() {
  byId('registerForm').addEventListener('submit', event => {
    event.preventDefault();
    const password = byId('registerPassword').value;
    const repeat = byId('registerPasswordRepeat');
    if (password !== repeat.value) {
      repeat.classList.add('is-invalid');
      repeat.setAttribute('aria-invalid', 'true');
      repeat.focus();
      return;
    }
    repeat.classList.remove('is-invalid');
    repeat.removeAttribute('aria-invalid');
    saveUser({ name: byId('registerName').value.trim(), email: byId('registerEmail').value.trim().toLowerCase() });
    location.href = 'account.html';
  });
  byId('registerPasswordRepeat').addEventListener('input', () => {
    byId('registerPasswordRepeat').classList.remove('is-invalid');
    byId('registerPasswordRepeat').removeAttribute('aria-invalid');
  });
}

function initAccount() {
  const user = currentUser();
  byId(user ? 'accountInfo' : 'accountGuest').classList.remove('d-none');
  if (!user) return;
  byId('accountName').textContent = user.name;
  byId('accountEmail').textContent = user.email;
  byId('logoutButton').addEventListener('click', () => { localStorage.removeItem(userKey); location.reload(); });
}

function initHistory() {
  const user = currentUser();
  if (!user) { byId('historyGuest').classList.remove('d-none'); return; }
  const bookings = getBookings().filter(booking => booking.email === user.email).reverse();
  if (bookings.length === 0) { byId('historyEmpty').classList.remove('d-none'); return; }
  for (const booking of bookings) {
    const restaurant = restaurants.find(item => item.id === booking.restaurantId);
    if (!restaurant) continue;
    const col = addText(byId('historyList'), 'div', 'col-12 col-md-6', '');
    const card = addText(col, 'article', 'card simple-card h-100', '');
    const body = addText(card, 'div', 'card-body', '');
    const title = addText(body, 'h2', 'h5', '');
    const link = addText(title, 'a', '', restaurant.name);
    link.href = `restaurant.html?id=${encodeURIComponent(restaurant.id)}`;
    addText(body, 'p', 'mb-1', `${prettyDate(booking.date)} в ${booking.time}`);
    addText(body, 'p', 'mb-1', `Гостей: ${booking.guests}`);
  }
}

if (page === 'search') initSearch();
if (page === 'restaurant') initRestaurant();
if (page === 'login') initLogin();
if (page === 'register') initRegister();
if (page === 'account') initAccount();
if (page === 'history') initHistory();
