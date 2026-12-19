import { bookingsApi } from '../api.js';
import { requireAuth } from '../auth.js';
import {
  alertHtml, escapeHtml, formatDateTime, initLayout, showToast,
} from '../common.js';

initLayout();

const user = requireAuth();
const tbody = document.getElementById('bookings-body');
const modal = document.getElementById('cancel-modal');
let bookings = [];
let cancelId = null;

function state(b) {
  if (b.status === 'cancelled') return 'cancelled';
  return new Date(b.startsAt) > new Date() ? 'upcoming' : 'past';
}

const BADGES = {
  upcoming: '<span class="badge text-bg-success">Подтверждена</span>',
  past: '<span class="badge text-bg-secondary">Завершена</span>',
  cancelled: '<span class="badge text-bg-danger">Отменена</span>',
};

function render() {
  const filter = document.querySelector('input[name="status"]:checked').value;
  const list = bookings.filter((b) => filter === 'all' || state(b) === filter);
  tbody.innerHTML = list.map((b) => `
    <tr>
      <td><a class="text-reset fw-semibold" href="restaurant.html?id=${b.restaurantId}">${escapeHtml(b.restaurantName)}</a>
        ${b.comment ? `<div class="small text-muted-tb">${escapeHtml(b.comment)}</div>` : ''}</td>
      <td><time datetime="${b.startsAt}">${formatDateTime(b.startsAt)}</time></td>
      <td>${b.guests}</td>
      <td>${BADGES[state(b)]}</td>
      <td class="text-end">${state(b) === 'upcoming'
        ? `<button class="btn btn-sm btn-outline-danger" data-cancel="${b.id}" aria-label="Отменить бронь в ${escapeHtml(b.restaurantName)}">Отменить</button>`
        : `<a class="btn btn-sm btn-outline-secondary" href="restaurant.html?id=${b.restaurantId}">Повторить</a>`}</td>
    </tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted-tb py-4">Бронирований нет.</td></tr>';
}

tbody.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-cancel]');
  if (!btn) return;
  cancelId = Number(btn.dataset.cancel);
  const b = bookings.find((x) => x.id === cancelId);
  document.getElementById('cancel-text').textContent = `${b.restaurantName}, ${formatDateTime(b.startsAt)}. Ресторан освободит столик для других гостей.`;
  bootstrap.Modal.getOrCreateInstance(modal).show();
});

document.getElementById('cancel-confirm').addEventListener('click', async () => {
  try {
    const updated = await bookingsApi.cancel(cancelId);
    bookings = bookings.map((b) => (b.id === updated.id ? updated : b));
    render();
    showToast('Бронь отменена');
  } catch (error) {
    showToast(error.message, 'danger');
  } finally {
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  }
});

document.getElementById('status-filter').addEventListener('change', render);

async function load() {
  try {
    bookings = await bookingsApi.list();
    render();
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5">${alertHtml(error.message)}</td></tr>`;
  }
}

if (user) load();
