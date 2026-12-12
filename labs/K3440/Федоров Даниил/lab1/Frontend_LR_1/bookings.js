const currentUser = JSON.parse(localStorage.getItem('current-user'));
let savedBookings = localStorage.getItem('bookings') || '[]';
let bookings = JSON.parse(savedBookings);
const body = document.getElementById('booking-rows');

if (!currentUser) {
    window.location.href = 'login.html';
} else {
    for (const booking of bookings) {
        if (booking.email !== currentUser.email) {
            continue;
        }

        const row = body.insertRow();
        row.insertCell().textContent = booking.restaurant;
        row.insertCell().textContent = booking.date;
        row.insertCell().textContent = booking.time;
        row.insertCell().textContent = booking.guests;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn-outline-danger btn-sm';
        button.textContent = 'Отменить';
        row.insertCell().appendChild(button);

        button.addEventListener('click', function () {
            if (!confirm('Отменить эту бронь?')) {
                return;
            }

            const activeUser = JSON.parse(localStorage.getItem('current-user'));
            if (!activeUser || activeUser.email !== booking.email) {
                window.location.href = 'login.html';
                return;
            }

            // Перечитываем список, если в другой вкладке его успели изменить.
            if (savedBookings !== (localStorage.getItem('bookings') || '[]')) {
                window.location.reload();
                return;
            }

            const remainingBookings = bookings.filter(function (item) {
                return item !== booking;
            });
            const updatedBookings = JSON.stringify(remainingBookings);
            localStorage.setItem('bookings', updatedBookings);

            bookings = remainingBookings;
            savedBookings = updatedBookings;
            row.remove();
        });
    }
}
