import { authApi } from '../api.js';
import { saveSession } from '../auth.js';
import { alertHtml, initLayout } from '../common.js';

initLayout();

const form = document.getElementById('login-form');
const errorBox = document.getElementById('form-error');

// Возвращаем только на страницы этого же сайта.
export function redirectAfterAuth() {
  const next = new URLSearchParams(location.search).get('next');
  window.location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : 'profile.html';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.innerHTML = '';
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const session = await authApi.login(form.elements.email.value.trim(), form.elements.password.value);
    saveSession(session);
    redirectAfterAuth();
  } catch (error) {
    errorBox.innerHTML = alertHtml(error.message);
  } finally {
    button.disabled = false;
  }
});
