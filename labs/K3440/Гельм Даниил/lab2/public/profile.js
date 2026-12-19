const session = currentSession();

async function showProfile() {
  if (!session) {
    document.querySelector('#guest').hidden = false;
    return;
  }

  document.querySelector('#profile').hidden = false;
  document.querySelector('#profile-name').textContent = session.user.name;
  document.querySelector('#profile-email').textContent = session.user.email;
  document.querySelector('#logout').addEventListener('click', function () {
    sessionStorage.removeItem('stolik-session');
    location.href = 'login.html';
  });

  try {
    const bookings = await api('/bookings');
    const list = document.querySelector('#bookings');
    for (const booking of bookings) {
      const row = document.createElement('li');
      row.className = 'list-group-item';
      const date = new Date(booking.date + 'T00:00').toLocaleDateString('ru-RU');
      row.textContent = booking.restaurantName + ' · ' + date + ' в ' + booking.time
        + ' · Гостей: ' + booking.guests;
      list.append(row);
    }
    document.querySelector('#no-bookings').hidden = bookings.length > 0;
  } catch (error) {
    if (error.status === 401) {
      location.href = 'login.html';
      return;
    }
    document.querySelector('#profile-error').hidden = false;
  }
}

showProfile();
