const photoUrls = [
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=1100&q=80',
];
const API = 'http://localhost:3001';
const sessionKey = 'stolik-api-session';
const session = () => JSON.parse(localStorage.getItem(sessionKey) || 'null');
const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
async function request(path, options = {}) {
  const token = session()?.token;
  const response = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Ошибка сервера: ${response.status}`);
  return data;
}
function setStatus(message, error = false) {
  const el = document.querySelector('#status');
  if (el) {
    el.textContent = message;
    el.classList.toggle('text-danger', error);
    el.classList.toggle('text-success', !error);
  }
}
function initNav() {
  const user = session()?.user;
  document.querySelectorAll('[data-auth-link]').forEach((a) => {
    a.textContent = user ? 'Кабинет' : 'Войти';
    a.href = user ? 'profile.html' : 'login.html';
  });
}
function card(r) {
  const photo = photoUrls[(Number(r.id) - 1) % photoUrls.length];
  return /* HTML */ `<div class="col-md-6 col-xl-4">
    <article class="restaurant-card">
      <div class="restaurant-art" style="--art:${r.color}">
        <img src="${photo}" alt="" loading="lazy" />
      </div>
      <div class="restaurant-body">
        <div class="d-flex justify-content-between gap-3">
          <h3>${escapeHtml(r.name)}</h3>
          <span class="restaurant-rating" aria-label="Рейтинг ${r.rating} из 5">★ ${r.rating}</span>
        </div>
        <p class="meta">
          ${escapeHtml(r.cuisine)} · ${escapeHtml(r.district)} · ${'₽'.repeat(r.price)}
        </p>
        <p class="description">${escapeHtml(r.description)}</p>
        <a
          class="btn btn-outline-primary"
          href="restaurant.html?id=${r.id}"
          aria-label="Подробнее о ресторане ${escapeHtml(r.name)}"
          >О ресторане</a
        >
      </div>
    </article>
  </div>`;
}
function initSearch() {
  const form = document.querySelector('#filters');
  const list = document.querySelector('#restaurant-list');
  const count = document.querySelector('#result-count');
  if (!form || !list || !count) return;

  let timer;
  let revision = 0;
  async function loadResults(currentRevision) {
    const params = new URLSearchParams();
    for (const name of ['query', 'cuisine', 'district', 'price']) {
      const value = form.elements[name].value.trim();
      if (value && value !== '0') params.set(name, value);
    }
    try {
      const restaurants = await request(`/restaurants?${params}`);
      if (currentRevision !== revision) return;
      list.innerHTML = restaurants.length
        ? restaurants.map(card).join('')
        : '<div class="col-12"><p class="empty">Ничего не найдено. Попробуйте изменить фильтры.</p></div>';
      count.textContent = `Найдено ресторанов: ${restaurants.length}`;
    } catch (error) {
      if (currentRevision !== revision) return;
      count.textContent = '';
      list.innerHTML = `<p class="empty">Не удалось загрузить рестораны. Запустите API-сервер. ${escapeHtml(error.message)}</p>`;
    }
  }
  function scheduleSearch() {
    clearTimeout(timer);
    const currentRevision = ++revision;
    timer = setTimeout(() => loadResults(currentRevision), 200);
  }
  form.addEventListener('input', scheduleSearch);
  form.addEventListener('change', scheduleSearch);
  loadResults(++revision);
}
async function initDetail() {
  const root = document.querySelector('#restaurant-detail');
  if (!root) return;
  const id = Number(new URLSearchParams(location.search).get('id'));
  let r;
  try {
    r = await request('/restaurants/' + id);
  } catch {
    root.innerHTML =
      '<p class="empty">Ресторан не найден или сервер недоступен. <a href="index.html">К поиску</a></p>';
    return;
  }
  document.title = `${r.name} — Столик`;
  root.innerHTML = /* HTML */ `<nav aria-label="Хлебные крошки">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.html">Рестораны</a></li>
        <li class="breadcrumb-item active" aria-current="page">${escapeHtml(r.name)}</li>
      </ol>
    </nav>
    <div class="row g-4">
      <div class="col-lg-6">
        <img
          class="detail-art"
          src="${photoUrls[(r.id - 1) % photoUrls.length]}"
          alt="Иллюстративная фотография интерьера"
          loading="lazy"
        />
      </div>
      <div class="col-lg-6">
        <p class="eyebrow">${escapeHtml(r.cuisine)} · ${escapeHtml(r.district)}</p>
        <h1 class="page-title">${escapeHtml(r.name)}</h1>
        <p aria-label="Рейтинг ${r.rating} из 5">★ ${r.rating} / 5</p>
        <p>${escapeHtml(r.description)}</p>
        <p>
          <strong>Адрес:</strong> ${escapeHtml(r.address)}<br /><strong>Время работы:</strong>
          ${escapeHtml(r.hours)}
        </p>
        <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#booking-modal">
          Забронировать столик
        </button>
      </div>
    </div>
    <section class="mt-5" aria-labelledby="photos-title">
      <h2 class="section-title" id="photos-title">Фотографии</h2>
      <img
        class="restaurant-photo"
        src="${photoUrls[(r.id + 2) % photoUrls.length]}"
        alt="Иллюстративная фотография интерьера"
        loading="lazy"
      />
    </section>
    <section class="mt-5" aria-labelledby="menu-title">
      <h2 class="section-title" id="menu-title">Популярное в меню</h2>
      <ul class="list-group">
        ${r.menu
          .map(
            ([name, price]) =>
              `<li class="list-group-item d-flex justify-content-between"><span>${escapeHtml(name)}</span><strong>${escapeHtml(price)}</strong></li>`,
          )
          .join('')}
      </ul>
    </section>
    <section class="mt-5" aria-labelledby="reviews-title">
      <h2 class="section-title" id="reviews-title">Отзывы</h2>
      <div class="review">
        <strong>Анна</strong> · ★★★★★
        <p>Уютное место и внимательный персонал. Вернёмся ещё!</p>
      </div>
      <div class="review">
        <strong>Михаил</strong> · ★★★★☆
        <p>Вкусно, столик подготовили к нашему приходу.</p>
      </div>
    </section>`;
  const form = document.querySelector('#booking-form');
  document.querySelector('#date').min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    if (!session()) {
      setStatus('Для бронирования войдите в аккаунт.', true);
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    try {
      await request('/my-bookings', {
        method: 'POST',
        body: JSON.stringify({
          restaurantId: r.id,
          date: data.date,
          time: data.time,
          guests: Number(data.guests),
        }),
      });
      setStatus('Столик забронирован. Подробности в личном кабинете.');
      form.reset();
    } catch (error) {
      setStatus(error.message, true);
    }
  });
}
function initAuth() {
  const form = document.querySelector('#auth-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    try {
      const result = await request(
        form.dataset.mode === 'register' ? '/auth/register' : '/auth/login',
        { method: 'POST', body: JSON.stringify(data) },
      );
      localStorage.setItem(sessionKey, JSON.stringify(result));
      location.href = 'profile.html';
    } catch (error) {
      setStatus(error.message, true);
    }
  });
}
async function initProfile() {
  const root = document.querySelector('#profile-content');
  if (!root) return;
  if (!session()) {
    location.replace('login.html');
    return;
  }
  const list = root.querySelector('#booking-list');
  let bookings;
  try {
    const user = await request('/auth/me');
    root.querySelector('#profile-name').textContent = user.name;
    root.querySelector('#profile-email').textContent = user.email;
    bookings = await request('/my-bookings');
  } catch (error) {
    localStorage.removeItem(sessionKey);
    location.replace('login.html');
    return;
  }
  function render() {
    list.innerHTML = bookings.length
      ? bookings
          .map(
            (b) =>
              /* HTML */ `<li
                class="list-group-item d-flex justify-content-between align-items-center gap-3"
              >
                <span
                  ><strong>${escapeHtml(b.restaurant)}</strong><br /><small
                    >${escapeHtml(b.date)} в ${escapeHtml(b.time)} · гостей: ${b.guests}</small
                  ></span
                ><button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  data-cancel="${b.id}"
                  aria-label="Отменить бронь в ${escapeHtml(b.restaurant)}"
                >
                  Отменить
                </button>
              </li>`,
          )
          .join('')
      : '<li class="list-group-item">Пока нет бронирований. <a href="index.html">Найти ресторан</a></li>';
  }
  render();
  list.addEventListener('click', async (e) => {
    const id = e.target.dataset.cancel;
    if (!id) return;
    try {
      await request('/my-bookings/' + encodeURIComponent(id), { method: 'DELETE' });
      bookings = bookings.filter((b) => b.id !== id);
      render();
    } catch (error) {
      alert(error.message);
    }
  });
  root.querySelector('#logout').onclick = async () => {
    await request('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem(sessionKey);
    location.href = 'index.html';
  };
}
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initSearch();
  initDetail();
  initAuth();
  initProfile();
});
