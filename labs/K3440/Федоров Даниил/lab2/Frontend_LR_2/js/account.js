const currentUser = JSON.parse(localStorage.getItem('current-user'));

if (!currentUser) {
    window.location.href = 'login.html';
} else {
    document.getElementById('account-name').textContent = currentUser.name;
    document.getElementById('account-email').textContent = currentUser.email;
} 

document.getElementById('logout-button').addEventListener('click', function () {
  localStorage.removeItem('current-user');
  localStorage.removeItem('accessToken');
  window.location.href = 'index.html';
});