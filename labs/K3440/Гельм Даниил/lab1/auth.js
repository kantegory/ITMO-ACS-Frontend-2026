const registerForm = document.querySelector('#register-form');
const authForm = registerForm || document.querySelector('#login-form');
const error = document.querySelector('#form-error');
const backTo = new URLSearchParams(location.search).get('restaurant');

if (backTo) {
  document.querySelector('#auth-link').search = new URLSearchParams({ restaurant: backTo });
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

async function hashPassword(email, password) {
  const data = new TextEncoder().encode(email + ':' + password);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

authForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  error.hidden = true;

  const email = document.querySelector('#email').value.trim().toLowerCase();
  const password = document.querySelector('#password').value;
  const passwordHash = await hashPassword(email, password);
  const users = readList('stolik-users');
  const existingUser = users.find(user => user.email === email);

  if (registerForm) {
    const name = document.querySelector('#name').value.trim();
    if (!name) {
      showError('Введите имя.');
      return;
    }
    if (existingUser) {
      showError('Аккаунт с такой почтой уже есть.');
      return;
    }
    users.push({ name, email, passwordHash });
    localStorage.setItem('stolik-users', JSON.stringify(users));
  } else if (!existingUser || existingUser.passwordHash !== passwordHash) {
    showError('Проверьте почту и пароль.');
    return;
  }

  sessionStorage.setItem('stolik-user', email);
  location.href = backTo ? 'restaurant.html?id=' + encodeURIComponent(backTo) : 'profile.html';
});
