function readList(key) {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function currentUser() {
  const email = sessionStorage.getItem('stolik-user');
  return readList('stolik-users').find(user => user.email === email);
}
