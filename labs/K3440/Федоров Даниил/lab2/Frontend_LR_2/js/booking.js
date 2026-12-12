const form = document.getElementById('booking-form');

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem('current-user'));
    const token = localStorage.getItem('accessToken');

    if (!currentUser || !token) {
        alert('Войдите в систему, чтобы забронировать столик.');
        window.location.href = 'login.html';
        return;
    }

    const booking = {
        userId: currentUser.id,
        restaurant: document.querySelector('main h1').textContent,
        date: document.getElementById('booking-date').value,
        time: document.getElementById('booking-time').value,
        guests: Number(document.getElementById('booking-guests').value),
    };

    try {
        const response = await fetch('http://127.0.0.1:3000/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(booking)
        });
        
        if (!response.ok) {
            alert('Не удалось сохранить бронь. Код ответа: ' + response.status);
            return;
        }

        form.reset();
        const modal = document.getElementById('exampleModal');
        bootstrap.Modal.getInstance(modal).hide();
    } catch (error) {
        alert('Не удалось связаться с сервером.');
        console.error(error);
    }
});