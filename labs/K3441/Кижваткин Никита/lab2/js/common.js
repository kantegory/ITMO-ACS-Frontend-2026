import { getUser, isAuthenticated, logout } from './auth.js';

export const CUISINES = {
  georgian: 'Грузинская',
  japanese: 'Японская',
  italian: 'Итальянская',
  russian: 'Русская',
  lebanese: 'Ливанская',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

export function icon(name, label) {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="icon" ${a11y}><use href="img/sprite.svg#${name}"></use></svg>`;
}

export function priceLevel(level) {
  return `<span class="price-level" aria-label="Уровень цен ${level} из 4">${'₽'.repeat(level)}<span class="off" aria-hidden="true">${'₽'.repeat(4 - level)}</span></span>`;
}

export function cover(cuisine, large = false) {
  return `<div class="cover cover-${cuisine}${large ? ' cover-lg' : ''}">${icon('dish')}</div>`;
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function alertHtml(message, type = 'danger') {
  return `<div class="alert alert-${type}" role="alert">${escapeHtml(message)}</div>`;
}

export function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.append(container);
  }
  const el = document.createElement('div');
  el.className = `toast text-bg-${type}`;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${escapeHtml(message)}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Закрыть"></button></div>`;
  container.append(el);
  el.addEventListener('hidden.bs.toast', () => el.remove());
  bootstrap.Toast.getOrCreateInstance(el).show();
}

// Тема: сохранённый выбор, иначе настройка ОС.
const THEME_KEY = 'tb_theme';

function currentTheme() {
  return localStorage.getItem(THEME_KEY)
    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.bsTheme = theme;
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
    btn.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
  }
}

export function renderAuthArea() {
  const area = document.getElementById('auth-area');
  if (!area) return;
  if (isAuthenticated()) {
    const user = getUser();
    area.innerHTML = `
      <a class="btn btn-outline-secondary" href="profile.html">${icon('user')} ${escapeHtml(user.name ?? user.email)}</a>
      <button class="btn btn-link text-secondary" type="button" id="logout-btn">${icon('logout', 'Выйти')}</button>`;
    document.getElementById('logout-btn').addEventListener('click', () => {
      logout();
      window.location.href = 'index.html';
    });
  } else {
    area.innerHTML = `
      <a class="btn btn-outline-secondary" href="register.html">Регистрация</a>
      <a class="btn btn-accent" href="login.html">Войти</a>`;
  }
}

export function initLayout() {
  applyTheme(currentTheme());
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
  renderAuthArea();
}
