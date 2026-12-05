const user = currentUser();

if (user) {
  document.querySelector('#profile').hidden = false;
  document.querySelector('#profile-name').textContent = user.name;
  document.querySelector('#profile-email').textContent = user.email;

  const bookings = readList('stolik-bookings').filter(booking => booking.email === user.email);
  const list = document.querySelector('#bookings');
  document.querySelector('#no-bookings').hidden = bookings.length > 0;

  for (const booking of bookings.reverse()) {
    const restaurant = restaurants.find(item => item.id === booking.restaurantId);
    const date = new Date(booking.date + 'T' + booking.time).toLocaleDateString('ru-RU');
    const item = document.createElement('li');
    item.className = 'list-group-item';
    item.textContent = `${restaurant.name} · ${date} в ${booking.time} · Гостей: ${booking.guests}`;
    list.append(item);
  }

  document.querySelector('#logout').addEventListener('click', function () {
    sessionStorage.removeItem('stolik-user');
    location.href = 'login.html';
  });
} else {
  document.querySelector('#guest').hidden = false;
}
