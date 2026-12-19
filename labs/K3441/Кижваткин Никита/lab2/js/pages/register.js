import { authApi } from '../api.js';
import { saveSession } from '../auth.js';
import { alertHtml, initLayout } from '../common.js';

initLayout();

const form = document.getElementById('register-form');
const errorBox = document.getElementById('form-error');
const { password, password2 } = form.elements;

// Совпадение паролей проверяем при каждом вводе, чтобы подсветка обновлялась сразу.
function checkPasswords() {
  password2.setCustomValidity(password.value === password2.value ? '' : 'mismatch');
}
password.addEventListener('input', checkPasswords);
password2.addEventListener('input', checkPasswords);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.innerHTML = '';
  checkPasswords();
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const session = await authApi.register({
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      password: form.elements.password.value,
    });
    saveSession(session);
    window.location.href = 'profile.html';
  } catch (error) {
    errorBox.innerHTML = alertHtml(error.message);
  } finally {
    button.disabled = false;
  }
});
