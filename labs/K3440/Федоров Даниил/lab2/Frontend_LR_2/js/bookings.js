const bookingsUrl = 'http://127.0.0.1:3000/bookings';
const token = localStorage.getItem('accessToken');
const body = document.getElementById('booking-rows');
const statusMessage = document.getElementById('bookings-status');

function goToLogin() {
    if (localStorage.getItem('accessToken') !== token) {
        window.location.reload();
        return;
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('current-user');
    window.location.href = 'login.html';
}

async function requestBookings(url, method = 'GET') {
    if (localStorage.getItem('accessToken') !== token) {
        window.location.reload();
        return null;
    }

    const response = await fetch(url, {
        method: method,
        headers: { Authorization: 'Bearer ' + token }
    });

    if (response.status === 401) {
        alert('Войдите снова, чтобы открыть бронирования.');
        goToLogin();
        return null;
    }

    if (!response.ok) {
        throw new Error('Ошибка API: ' + response.status);
    }

    return response;
}

function addBookingRow(booking) {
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

    button.addEventListener('click', async function () {
        if (!confirm('Отменить эту бронь?')) {
            return;
        }

        button.disabled = true;
        try {
            const url = bookingsUrl + '/' + encodeURIComponent(booking.id);
            const response = await requestBookings(url, 'DELETE');

            if (response) {
                row.remove();
                statusMessage.textContent = body.rows.length === 0
                    ? 'Бронирование отменено. У вас больше нет броней.'
                    : 'Бронирование отменено.';
            }
        } catch (error) {
            statusMessage.textContent = 'Не удалось отменить бронирование.';
            console.error(error);
        } finally {
            button.disabled = false;
        }
    });
}

async function loadBookings() {
    if (!token) {
        goToLogin();
        return;
    }

    try {
        const response = await requestBookings(bookingsUrl);
        if (!response) {
            return;
        }

        const bookings = await response.json();
        for (const booking of bookings) {
            addBookingRow(booking);
        }

        statusMessage.textContent = bookings.length === 0 ? 'У вас пока нет бронирований.' : '';
    } catch (error) {
        statusMessage.textContent = 'Не удалось загрузить бронирования.';
        console.error(error);
    }
}

loadBookings();
