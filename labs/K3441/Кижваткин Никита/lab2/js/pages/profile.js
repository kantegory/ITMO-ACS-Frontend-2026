import { authApi, bookingsApi } from '../api.js';
import { logout, requireAuth, saveUser } from '../auth.js';
import {
  alertHtml, escapeHtml, formatDate, formatDateTime, icon, initLayout, plural, renderAuthArea, showToast,
} from '../common.js';

initLayout();

const sessionUser = requireAuth();
const card = document.getElementById('profile-card');
const editForm = document.getElementById('edit-form');

function renderProfile(user) {
  card.innerHTML = `
    <div class="card text-center shadow-sm">
      <div class="card-body">
        <div class="avatar mx-auto mb-3" aria-hidden="true">${escapeHtml((user.name || user.email)[0].toUpperCase())}</div>
        <h2 class="h4 mb-0">${escapeHtml(user.name || 'Без имени')}</h2>
        <p class="text-muted-tb">${escapeHtml(user.email)}</p>
        <dl class="list-group list-group-flush text-start mb-3">
          <div class="list-group-item bg-transparent d-flex justify-content-between"><dt class="fw-normal">Телефон</dt><dd class="mb-0">${escapeHtml(user.phone || '—')}</dd></div>
          <div class="list-group-item bg-transparent d-flex justify-content-between"><dt class="fw-normal">С нами с</dt><dd class="mb-0">${user.createdAt ? formatDate(user.createdAt) : '—'}</dd></div>
        </dl>
        <div class="d-grid gap-2">
          <button class="btn btn-outline-secondary" data-bs-toggle="modal" data-bs-target="#edit-modal">Редактировать профиль</button>
          <button class="btn btn-link text-danger" id="profile-logout">${icon('logout')} Выйти</button>
        </div>
      </div>
    </div>`;
  document.getElementById('profile-logout').addEventListener('click', () => {
    logout();
    window.location.href = 'index.html';
  });
  editForm.elements.name.value = user.name ?? '';
  editForm.elements.phone.value = user.phone ?? '';
}

function stat(value, label) {
  return `<div class="col-sm-4"><div class="card card-body text-center">
    <div class="display-6 fw-bold text-accent">${value}</div><div class="text-muted-tb">${label}</div></div></div>`;
}

async function load() {
  try {
    const [user, bookings] = await Promise.all([authApi.me(), bookingsApi.list()]);
    saveUser(user);
    renderProfile(user);

    const now = new Date();
    const upcoming = bookings
      .filter((b) => b.status === 'confirmed' && new Date(b.startsAt) > now)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

    document.getElementById('stats').innerHTML = [
      stat(bookings.length, plural(bookings.length, 'бронирование', 'бронирования', 'бронирований')),
      stat(upcoming.length, 'предстоящих'),
      stat(bookings.filter((b) => b.status === 'cancelled').length, 'отменённых'),
    ].join('');

    document.getElementById('upcoming').innerHTML = upcoming.slice(0, 3).map((b) => `
      <li class="list-group-item bg-transparent d-flex justify-content-between align-items-center">
        <div><a class="fw-semibold text-reset" href="restaurant.html?id=${b.restaurantId}">${escapeHtml(b.restaurantName)}</a>
          <div class="small text-muted-tb">${icon('calendar')} ${formatDateTime(b.startsAt)} · ${icon('users')} ${b.guests} ${plural(b.guests, 'гость', 'гостя', 'гостей')}</div></div>
        <span class="badge text-bg-success">Подтверждена</span>
      </li>`).join('') || '<li class="list-group-item bg-transparent text-muted-tb">Нет предстоящих броней. <a class="text-accent" href="index.html">Найти ресторан</a></li>';
  } catch (error) {
    card.innerHTML = alertHtml(error.message);
  }
}

editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const user = await authApi.updateMe({
      name: editForm.elements.name.value.trim(),
      phone: editForm.elements.phone.value.trim(),
    });
    saveUser(user);
    renderProfile(user);
    renderAuthArea();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('edit-modal')).hide();
    showToast('Профиль сохранён');
  } catch (error) {
    showToast(error.message, 'danger');
  }
});

if (sessionUser) load();
