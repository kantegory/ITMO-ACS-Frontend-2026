const loginLink = document.getElementById('auth-link');

if (localStorage.getItem('current-user')) {
  loginLink.textContent = 'Личный кабинет';
  loginLink.href = 'account.html';
}