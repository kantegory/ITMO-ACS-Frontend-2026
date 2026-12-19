const registerForm = document.querySelector('#register-form');
const authForm = registerForm || document.querySelector('#login-form');
const error = document.querySelector('#form-error');
const backTo = new URLSearchParams(location.search).get('restaurant');
const submit = authForm.querySelector('button[type="submit"]');

if (backTo) {
  document.querySelector('#auth-link').search = new URLSearchParams({ restaurant: backTo });
}

authForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  error.hidden = true;

  const data = {
    email: document.querySelector('#email').value.trim().toLowerCase(),
    password: document.querySelector('#password').value,
  };
  if (registerForm) {
    data.name = document.querySelector('#name').value.trim();
    if (!data.name) {
      error.textContent = 'Введите имя.';
      error.hidden = false;
      return;
    }
  }

  submit.disabled = true;
  try {
    const session = await api(registerForm ? '/register' : '/login', data);
    sessionStorage.setItem('stolik-session', JSON.stringify(session));
    location.href = backTo ? 'restaurant.html?id=' + encodeURIComponent(backTo) : 'profile.html';
  } catch (requestError) {
    if (requestError.status === 400) {
      error.textContent = registerForm
        ? 'Проверьте данные. Возможно, аккаунт с такой почтой уже есть.'
        : 'Проверьте почту и пароль.';
    } else {
      error.textContent = 'Не удалось связаться с сервером.';
    }
    error.hidden = false;
    submit.disabled = false;
  }
});
