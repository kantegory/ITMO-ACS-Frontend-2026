/* Lab 1 uses local browser data. A real account and restaurant confirmation need an API. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const storage = {
  read(key, fallback) {
    try {
      const saved = localStorage.getItem(key) ?? localStorage.getItem(key.replace(/^reserva\./, 'stolik.'));
      return JSON.parse(saved) ?? fallback;
    }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
};

const places = {
  leaves: { name: 'Листва', cuisine: 'Авторская кухня', location: 'Петроградская', price: '2 400 ₽', rating: '4,9', image: 'terrace.png', lead: 'Сезонное меню и терраса на Петроградской стороне.', description: '«Листва» — ресторан с сезонной кухней и террасой. В меню — блюда из местных продуктов, паста и десерты.', menu: [['Тартар из томатов', 'С зеленью и мягким сыром', '690 ₽'], ['Паста с белыми грибами', 'С пармезаном и свежим тимьяном', '1 190 ₽'], ['Ягодный десерт', 'Нежный крем и сезонные ягоды', '590 ₽']] },
  osteria: { name: 'Остерия', cuisine: 'Итальянская кухня', location: 'Центр', price: '1 800 ₽', rating: '4,8', image: 'osteria.png', lead: 'Паста и итальянские блюда в центре города.', description: 'В «Остерии» подают пасту, закуски и десерты. Зал рассчитан на небольшие компании и ужины вдвоём.', menu: [['Брускетта с томатами', 'Базилик, оливковое масло', '490 ₽'], ['Паста карбонара', 'Пекорино, гуанчале, чёрный перец', '890 ₽'], ['Тирамису', 'Классический итальянский десерт', '520 ₽']] },
  supper: { name: 'Тихий вечер', cuisine: 'Европейская кухня', location: 'Васильевский остров', price: '2 900 ₽', rating: '4,9', image: 'supper.png', lead: 'Европейская кухня и небольшой зал на Васильевском острове.', description: '«Тихий вечер» — ресторан с камерным залом и европейским меню. Подойдёт для спокойного ужина.', menu: [['Тёплый салат с грушей', 'Сыр, орехи, медовая заправка', '790 ₽'], ['Утиная грудка', 'С ягодным соусом и овощами', '1 590 ₽'], ['Шоколадный мусс', 'С морской солью', '650 ₽']] },
  mint: { name: 'Мята', cuisine: 'Европейская кухня', location: 'Центр', price: '1 400 ₽', rating: '4,7', image: 'terrace.png', lead: 'Европейское меню для завтрака и обеда в центре.', description: '«Мята» — ресторан в центре города. В меню есть завтраки, обеды и десерты.', menu: [['Салат с авокадо', 'Свежие овощи и цитрусовая заправка', '590 ₽'], ['Курица с овощами', 'На гриле, с пряными травами', '890 ₽'], ['Чизкейк', 'С ягодным соусом', '420 ₽']] }
};

function showToast(message) {
  const toast = $('#toast-message');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 4000);
}

function localToday() {
  const date = new Date();
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function initNavigation() {
  const button = $('.mobile-menu');
  const nav = $('#site-navigation');
  button?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
}

function initSearch() {
  const filters = $('#filters-form');
  if (!filters) return;
  const cards = $$('.restaurant-card');
  const query = $('#search-query');
  const heroLocation = $('#hero-location');
  const heroCuisine = $('#hero-cuisine');
  const count = $('#result-count');
  const empty = $('#empty-state');
  const render = () => {
    const cuisines = $$('input[name="cuisine"]:checked', filters).map(input => input.value);
    const prices = $$('input[name="price"]:checked', filters).map(input => Number(input.value));
    const maxPrice = prices.length ? Math.max(...prices) : Infinity;
    const location = $('select[name="location"]', filters).value;
    const words = query.value.trim().toLocaleLowerCase('ru');
    let visible = 0;
    cards.forEach(card => {
      const matches = (!cuisines.length || cuisines.includes(card.dataset.cuisine)) &&
        (!location || location === card.dataset.location) &&
        Number(card.dataset.price) <= maxPrice &&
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

function setText(selector, value) { const element = $(selector); if (element) element.textContent = value; }

function initRestaurant() {
  const key = new URLSearchParams(location.search).get('place');
  const place = places[key] ?? places.leaves;
  const placeKey = places[key] ? key : 'leaves';
  setText('#crumb-name', place.name);
  setText('#detail-cuisine', `${place.cuisine} · ${place.location}`);
  setText('#detail-name', place.name);
  setText('#detail-lead', place.lead);
  setText('#detail-description', place.description);
  setText('#detail-rating', place.rating);
  setText('#detail-location', place.location);
  setText('#detail-price', `Средний чек ${place.price}`);
  document.title = `${place.name} — RESERVA`;
  const image = $('#detail-image');
  image.src = `assets/images/${place.image}`;
  image.alt = `Интерьер ресторана ${place.name}`;
  $('#detail-image-2').src = `assets/images/${place.image}`;
  $('#detail-image-2').alt = `Деталь интерьера ресторана ${place.name}`;
  $('#detail-image-3').src = `assets/images/${place.image}`;
  $('#detail-image-3').alt = `Места для гостей ресторана ${place.name}`;
  const menu = $('#detail-menu');
  menu.replaceChildren(...place.menu.map(([name, description, price]) => {
    const item = document.createElement('div'); item.className = 'menu-item';
    const copy = document.createElement('div');
    const title = document.createElement('strong'); title.textContent = name;
    const desc = document.createElement('span'); desc.textContent = description;
    const cost = document.createElement('b'); cost.textContent = price;
    copy.append(title, desc); item.append(copy, cost); return item;
  }));
  const date = $('#booking-date');
  date.min = localToday();
  date.value = localToday();
  const dialog = $('#booking-dialog');
  $('#booking-preview').addEventListener('submit', event => {
    event.preventDefault();
    const time = $('#booking-time').value;
    const guests = $('#booking-guests').value;
    if (new Date(`${date.value}T${time}:00`) <= new Date()) { showToast('Выберите будущую дату и время.'); return; }
    setText('#booking-summary', `${place.name} · ${new Date(`${date.value}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} · ${time} · ${guests} гостей`);
    const profile = storage.read('reserva.profile', {});
    $('#guest-name').value = profile.name ?? '';
    $('#guest-phone').value = profile.phone ?? '';
    setText('#booking-error', '');
    dialog.showModal();
    $('#guest-name').focus();
  });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  $('#cancel-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  $('#booking-confirm').addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#guest-name').value.trim();
    const phone = $('#guest-phone').value.trim();
    const error = $('#booking-error');
    if (name.length < 2 || !/^[+0-9()\-\s]{10,20}$/.test(phone)) { error.textContent = 'Проверьте имя и номер телефона.'; return; }
    const bookings = storage.read('reserva.bookings', []);
    bookings.push({ id: String(Date.now()), place: placeKey, date: date.value, time: $('#booking-time').value, guests: Number($('#booking-guests').value), name, phone, status: 'upcoming' });
    if (!storage.write('reserva.bookings', bookings)) { error.textContent = 'Не удалось сохранить данные в браузере.'; return; }
    const profile = storage.read('reserva.profile', {});
    storage.write('reserva.profile', { ...profile, name, phone });
    dialog.close();
    location.href = 'bookings.html?created=1';
  });
}

function initAuth() {
  const register = $('#register-form');
  register?.addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#register-name').value.trim();
    const email = $('#register-email').value.trim();
    if (name.length < 2) { showToast('Укажите имя не короче двух символов.'); return; }
    if (!storage.write('reserva.profile', { name, email })) { showToast('Не удалось сохранить профиль в браузере.'); return; }
    location.href = 'profile.html';
  });
  const login = $('#login-form');
  login?.addEventListener('submit', event => {
    event.preventDefault();
    const email = $('#login-email').value.trim();
    const profile = storage.read('reserva.profile', {});
    const name = profile.email === email ? profile.name : email.split('@')[0];
    if (!storage.write('reserva.profile', { ...profile, name, email })) { showToast('Не удалось сохранить профиль в браузере.'); return; }
    location.href = 'profile.html';
  });
}

function bookingIsUpcoming(booking) {
  return booking.status !== 'cancelled' && new Date(`${booking.date}T${booking.time}:00`) >= new Date();
}

function createBookingItem(booking, allowCancel = false) {
  const place = places[booking.place] ?? places.leaves;
  const article = document.createElement('article'); article.className = 'booking-item';
  const image = document.createElement('img'); image.src = `assets/images/${place.image}`; image.alt = `Ресторан ${place.name}`;
  const copy = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = place.name;
  const details = document.createElement('p');
  const date = new Date(`${booking.date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  details.textContent = `${date} · ${booking.time} · ${booking.guests} гостей`;
  copy.append(title, details);
  const statusWrap = document.createElement('div'); statusWrap.className = 'booking-status';
  const status = document.createElement('span');
  const upcoming = bookingIsUpcoming(booking);
  status.className = `status${booking.status === 'cancelled' ? ' cancelled' : upcoming ? '' : ' past'}`;
  status.textContent = booking.status === 'cancelled' ? 'Отменено' : upcoming ? 'Сохранено локально' : 'Завершено';
  statusWrap.append(status);
  if (allowCancel && upcoming) {
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Отменить'; cancel.dataset.cancelBooking = booking.id;
    statusWrap.append(document.createElement('br'), cancel);
  }
  article.append(image, copy, statusWrap);
  return article;
}

function initAccount() {
  const profile = storage.read('reserva.profile', {});
  const bookings = storage.read('reserva.bookings', []);
  const upcoming = bookings.filter(bookingIsUpcoming);
  if (document.body.dataset.page === 'profile') {
    setText('#welcome-title', `Здравствуйте, ${profile.name || 'гость'}!`);
    setText('#stat-upcoming', String(upcoming.length));
    setText('#stat-total', String(bookings.length));
    const list = $('#profile-bookings');
    if (upcoming.length) list.replaceChildren(...upcoming.slice(0, 3).map(booking => createBookingItem(booking)));
    $('#profile-name').value = profile.name ?? '';
    $('#profile-email').value = profile.email ?? '';
    $('#profile-phone').value = profile.phone ?? '';
    $('#profile-form').addEventListener('submit', event => {
      event.preventDefault();
      const name = $('#profile-name').value.trim();
      const email = $('#profile-email').value.trim();
      const phone = $('#profile-phone').value.trim();
      if (name.length < 2) { showToast('Укажите имя не короче двух символов.'); return; }
      if (!storage.write('reserva.profile', { name, email, phone })) { showToast('Не удалось сохранить изменения.'); return; }
      setText('#welcome-title', `Здравствуйте, ${name}!`);
      showToast('Данные сохранены в этом браузере.');
    });
  }
  if (document.body.dataset.page === 'bookings') {
    const current = $('#current-bookings');
    if (upcoming.length) current.replaceChildren(...upcoming.map(booking => createBookingItem(booking, true)));
    const previous = bookings.filter(booking => !bookingIsUpcoming(booking));
    if (previous.length) $('#history-bookings').replaceChildren(...previous.map(booking => createBookingItem(booking)));
    current.addEventListener('click', event => {
      const button = event.target.closest('[data-cancel-booking]');
      if (!button) return;
      if (!confirm('Отменить это локальное бронирование?')) return;
      const entry = bookings.find(booking => booking.id === button.dataset.cancelBooking);
      if (!entry) return;
      entry.status = 'cancelled';
      if (!storage.write('reserva.bookings', bookings)) { showToast('Не удалось отменить бронирование.'); return; }
      location.reload();
    });
    if (new URLSearchParams(location.search).has('created')) {
      showToast('Бронь сохранена в этом браузере. Ресторану заявка не отправлена.');
      history.replaceState(null, '', 'bookings.html');
    }
  }
}

initNavigation();
if (document.body.dataset.page === 'search') initSearch();
if (document.body.dataset.page === 'restaurant') initRestaurant();
if (['login', 'register'].includes(document.body.dataset.page)) initAuth();
if (['profile', 'bookings'].includes(document.body.dataset.page)) initAccount();
