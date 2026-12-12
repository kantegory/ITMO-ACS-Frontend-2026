const form = document.getElementById('booking-form');

form.addEventListener('submit', function(event) {
    event.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem('current-user'));
    if (!currentUser) {
        alert('Войдите в систему, чтобы забронировать столик.');
        window.location.href = 'login.html';
        return;
    }

    const bookingData = {
        email: currentUser.email,
        restaurant: document.querySelector('main h1').textContent,
        date: document.getElementById('booking-date').value,
        time: document.getElementById('booking-time').value,
        guests: Number(document.getElementById('booking-guests').value),
    };

    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(bookingData);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    form.reset();

    const modalElement = document.getElementById('exampleModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide();
});