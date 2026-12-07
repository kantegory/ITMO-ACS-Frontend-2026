async function initRestaurant() {
    const nameEl = document.getElementById('restaurantName');
    if (!nameEl) return;

    const id = new URLSearchParams(location.search).get('id') || '1';
    let restaurant;

    try {
        restaurant = await api(`/restaurants/${id}`);

        nameEl.textContent = restaurant.name;
        document.getElementById('breadcrumbName').textContent = restaurant.name;
        document.getElementById('restaurantImage').src = restaurant.image;
        document.getElementById('restaurantAddress').textContent = restaurant.district + ' район';
        document.getElementById('restaurantRating').textContent = '★ ' + restaurant.rating;
        document.getElementById('restaurantCuisine').textContent = restaurant.cuisine + ' кухня';
        document.getElementById('restaurantPrice').textContent = restaurant.price;
        document.getElementById('restaurantDescription').textContent = restaurant.description;

        document.title = restaurant.name + ' — Ресторатор';
    } catch {
        nameEl.textContent = 'Ресторан не найден';
        return;
    }

    const reviewsBox = document.getElementById('reviewsContainer');

    try {
        const reviews = await api(`/reviews?restaurantId=${id}`);

        if (!reviews.length) {
            reviewsBox.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info">Отзывов пока нет</div>
                </div>
            `;
        } else {
            reviewsBox.innerHTML = reviews.map(review => `
                <div class="col-md-6">
                    <div class="card h-100">
                        <div class="card-body">
                            <h5 class="card-title">${review.author}</h5>
                            <p class="text-warning">${'★'.repeat(review.rating)}</p>
                            <p class="card-text">${review.text}</p>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch {
        reviewsBox.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">Не удалось загрузить отзывы</div>
            </div>
        `;
    }

    document.getElementById('btnSubmitBooking').onclick = async () => {
        const user = getUser();

        if (!user) {
            alert('Для бронирования нужно войти');
            location.href = 'login.html';
            return;
        }

        const date = document.getElementById('bookingDate').value;
        const time = document.getElementById('bookingTime').value;

        if (!date || !time) {
            alert('Выберите дату и время');
            return;
        }

        try {
            await api('/bookings', 'POST', {
                restaurantId: Number(id),
                restaurantName: restaurant.name,
                date,
                time,
                guests: document.getElementById('bookingGuests').value,
                wishes: document.getElementById('bookingWishes').value,
                userId: user.id,
                status: 'Ожидает',
                createdAt: new Date().toISOString()
            });

            alert('Столик забронирован!');

            const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
            if (modal) modal.hide();

            document.getElementById('bookingForm').reset();
        } catch (err) {
            alert('Ошибка бронирования: ' + err.message);
        }
    };
}

document.addEventListener('DOMContentLoaded', initRestaurant);
